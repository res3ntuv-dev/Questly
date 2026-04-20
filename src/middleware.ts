import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Rate limiting using simple in-memory store
// In production, use Redis or similar
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMITS: Record<string, { limit: number; windowMs: number }> = {
  default: { limit: 100, windowMs: 60 * 1000 }, // 100 req/min
  auth: { limit: 10, windowMs: 60 * 1000 }, // 10 req/min for auth
  ai: { limit: 30, windowMs: 60 * 1000 }, // 30 req/min for AI
};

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

function checkRateLimit(key: string, limit: number, windowMs: number): { allowed: boolean; retryAfter: number } {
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

// Clean up old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitMap.entries()) {
    if (now > record.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}, 60 * 1000); // Every minute

export function middleware(req: NextRequest) {
  // Skip rate limiting for static files and health checks
  if (
    req.nextUrl.pathname.startsWith("/_next/") ||
    req.nextUrl.pathname.startsWith("/static/") ||
    req.nextUrl.pathname.startsWith("/icons/") ||
    req.nextUrl.pathname === "/api/health" ||
    req.nextUrl.pathname === "/health"
  ) {
    return NextResponse.next();
  }

  const ip = getClientIP(req);
  const config = getRateLimitConfig(req.nextUrl.pathname);
  const key = `${req.nextUrl.pathname}:${ip}`;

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
    "/((?!_next|static|icons|health).*)",
  ],
};
