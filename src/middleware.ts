import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Edge-compatible in-memory rate limiter (no Redis/Node.js deps)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const MAX_MAP_SIZE = 10000; // Prevent memory exhaustion

function edgeRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: boolean; retryAfterMs: number } {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    // Prevent unbounded map growth
    if (rateLimitMap.size >= MAX_MAP_SIZE && !record) {
      // Emergency cleanup: remove 10% oldest entries
      const entries = Array.from(rateLimitMap.entries());
      entries.sort((a, b) => a[1].resetTime - b[1].resetTime);
      for (let i = 0; i < entries.length * 0.1; i++) {
        rateLimitMap.delete(entries[i][0]);
      }
    }
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return { ok: true, retryAfterMs: 0 };
  }

  if (record.count >= limit) {
    return { ok: false, retryAfterMs: record.resetTime - now };
  }

  record.count++;
  return { ok: true, retryAfterMs: 0 };
}

// Periodically clean up stale entries (runs once per Edge isolate lifetime)
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateLimitMap.entries()) {
    if (now > v.resetTime) rateLimitMap.delete(k);
  }
}, 60_000);

function getClientIP(req: NextRequest): string {
  // Prefer CF-Connecting-IP (Cloudflare) as it's hardest to spoof
  const cfIP = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIP && isValidIP(cfIP)) return cfIP;

  const xff = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (xff && isValidIP(xff)) return xff;

  const xri = req.headers.get("x-real-ip")?.trim();
  if (xri && isValidIP(xri)) return xri;

  // Fallback to random ID per request (rate limit won't be effective but won't break)
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isValidIP(ip: string): boolean {
  // Basic IPv4 validation
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (!ipv4Regex.test(ip)) return true; // Assume IPv6 or other is valid
  const parts = ip.split(".").map(Number);
  return parts.every(p => p >= 0 && p <= 255);
}

const RATE_LIMITS: Record<string, { limit: number; windowMs: number }> = {
  default: { limit: 100, windowMs: 60 * 1000 },
  auth: { limit: 10, windowMs: 60 * 1000 },
  ai: { limit: 30, windowMs: 60 * 1000 },
};

// Protected routes that require authentication
const PROTECTED_ROUTES = [
  "/app/",
  "/profile/",
  "/habits/",
  "/history/",
  "/calendar/",
  "/stats/",
  "/leaderboard/",
  "/weekly-report/",
  "/onboarding/",
  "/goals/",
  "/accountability/",
  "/notes/",
  "/projects/",
  "/inbox/",
];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some(route =>
    pathname.startsWith(route) || pathname === route.replace(/\/$/, "")
  );
}

function getRateLimitConfig(pathname: string): { limit: number; windowMs: number } {
  if (pathname.startsWith("/api/auth/") || pathname === "/api/login" || pathname === "/api/register") {
    return RATE_LIMITS.auth;
  }
  if (pathname.startsWith("/api/ai-") || pathname === "/api/decompose" || pathname === "/api/crisis") {
    return RATE_LIMITS.ai;
  }
  return RATE_LIMITS.default;
}

export function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // Skip for static files and health checks
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/static/") ||
    pathname.startsWith("/icons/") ||
    pathname === "/api/health" ||
    pathname === "/health" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register")
  ) {
    return NextResponse.next();
  }

  // Check authentication for protected routes
  if (isProtectedRoute(pathname)) {
    const token =
      req.cookies.get("authjs.session-token")?.value ??
      req.cookies.get("__Secure-authjs.session-token")?.value;

    if (!token) {
      const loginUrl = new URL("/login", req.url);
      // Only allow same-origin relative paths to prevent open redirect attacks
      if (pathname.startsWith("/") && !pathname.startsWith("//")) {
        loginUrl.searchParams.set("callbackUrl", pathname);
      }
      return NextResponse.redirect(loginUrl);
    }
  }

  // Rate limiting for API routes only (in-memory, Edge-compatible)
  if (pathname.startsWith("/api/")) {
    const ip = getClientIP(req);
    const config = getRateLimitConfig(pathname);
    const key = `${pathname}:${ip}`;

    const { ok, retryAfterMs } = edgeRateLimit(key, config.limit, config.windowMs);

    if (!ok) {
      const retryAfter = Math.ceil(retryAfterMs / 1000);
      return new NextResponse(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": retryAfter.toString(),
            "X-RateLimit-Limit": config.limit.toString(),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Window": (config.windowMs / 1000).toString(),
          },
        }
      );
    }

    // CSRF protection for mutating operations
    const method = req.method;
    const isMutating = ["POST", "PATCH", "PUT", "DELETE"].includes(method);
    const isAuthEndpoint = pathname.startsWith("/api/auth/") || pathname === "/api/login" || pathname === "/api/register" || pathname === "/api/kofi/webhook";

    if (isMutating && !isAuthEndpoint) {
      const origin = req.headers.get("origin");
      const referer = req.headers.get("referer");
      const allowedOrigin = process.env.NEXT_PUBLIC_APP_URL || "https://questly.app";

      // Allow same-origin requests or requests with no origin (same-origin policy).
      // Use strict hostname equality to prevent subdomain bypass (evil.questly.app).
      const allowedHostname = new URL(allowedOrigin).hostname;
      const originHostname = origin ? (() => { try { return new URL(origin).hostname; } catch { return ""; } })() : "";
      const isSameOrigin = !origin || originHostname === allowedHostname;
      const isSameReferer = !referer || referer.startsWith(allowedOrigin);

      if (!isSameOrigin && !isSameReferer) {
        return new NextResponse(
          JSON.stringify({ error: "CSRF verification failed" }),
          { status: 403, headers: { "Content-Type": "application/json" } }
        );
      }
    }
  }

  // Add security headers
  const response = NextResponse.next();

  // Edge-compatible request ID
  const requestId = `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 11)}`;
  response.headers.set("X-Request-ID", requestId);

  // Generate per-request nonce for nonce-based CSP (eliminates 'unsafe-inline')
  const nonce = Buffer.from(
    `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 15)}`
  ).toString("base64");

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://cdn.pixabay.com https://lh3.googleusercontent.com",
    "media-src 'self' https://cdn.pixabay.com",
    "connect-src 'self' https://api.groq.com https://api.resend.com https://*.sentry.io",
    "worker-src 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("x-nonce", nonce);

  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    "/app/:path*",
    "/admin/:path*",
    "/profile/:path*",
    "/habits/:path*",
    "/history/:path*",
    "/calendar/:path*",
    "/stats/:path*",
    "/leaderboard/:path*",
    "/weekly-report/:path*",
    "/onboarding/:path*",
    "/((?!_next|static|icons|health|login|register).*)",
  ],
};
