import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Edge-compatible in-memory rate limiter (no Redis/Node.js deps)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function edgeRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: boolean; retryAfterMs: number } {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return { ok: true, retryAfterMs: 0 };
  }

  if (record.count >= limit) {
    return { ok: false, retryAfterMs: record.resetTime - now };
  }

  record.count++;
  return { ok: true, retryAfterMs: 0 };
}

// Periodically clean up stale entries
if (typeof globalThis !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of rateLimitMap.entries()) {
      if (now > v.resetTime) rateLimitMap.delete(k);
    }
  }, 60_000);
}

function getClientIP(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (xff) return xff;
  const xri = req.headers.get("x-real-ip")?.trim();
  if (xri) return xri;
  return "unknown";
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
];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some(route => pathname.startsWith(route));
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
            "X-RateLimit-Window": (config.windowMs / 1000).toString(),
          },
        }
      );
    }
  }

  // Add security headers
  const response = NextResponse.next();
  // Edge-compatible request ID (crypto.randomUUID not available in Edge Runtime)
  const requestId = `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 11)}`;
  response.headers.set("X-Request-ID", requestId);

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
