import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Rate limiting using simple in-memory store
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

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

function getClientIP(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    req.headers.get("x-client-ip") ??
    "unknown"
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

let lastCleanup = 0;

function cleanupStaleEntries() {
  const now = Date.now();
  if (now - lastCleanup < 60_000) return;
  lastCleanup = now;
  for (const [key, record] of rateLimitMap.entries()) {
    if (now > record.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}

function checkRateLimit(key: string, limit: number, windowMs: number): { allowed: boolean; retryAfter: number } {
  cleanupStaleEntries();

  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }

  if (record.count >= limit) {
    const retryAfter = Math.ceil((record.resetTime - now) / 1000);
    return { allowed: false, retryAfter };
  }

  record.count++;
  return { allowed: true, retryAfter: 0 };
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
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Rate limiting for API routes only
  if (pathname.startsWith("/api/")) {
    const ip = getClientIP(req);
    const config = getRateLimitConfig(pathname);
    const key = `${pathname}:${ip}`;

    const { allowed, retryAfter } = checkRateLimit(key, config.limit, config.windowMs);

    if (!allowed) {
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
  response.headers.set("X-Request-ID", crypto.randomUUID());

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
