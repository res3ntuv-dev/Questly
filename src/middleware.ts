import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIP } from "@/lib/utils";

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

export async function middleware(req: NextRequest) {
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

  // Rate limiting for API routes only (Redis-based, shared across all instances)
  if (pathname.startsWith("/api/")) {
    const ip = getClientIP(req);
    const config = getRateLimitConfig(pathname);
    const key = `${pathname}:${ip}`;

    const { ok, retryAfterMs } = await rateLimit(key, config.limit, config.windowMs);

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
