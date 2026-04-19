import { NextRequest } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { auth } from "@/lib/auth";

// Rate limiting configuration for different endpoint types
const RATE_LIMIT_CONFIGS = {
  // Auth endpoints - stricter limits
  auth: { limit: 5, windowMs: 15 * 60 * 1000 }, // 5 requests per 15 minutes
  // AI endpoints - moderate limits to prevent abuse
  ai: { limit: 30, windowMs: 60 * 1000 }, // 30 requests per minute
  // General API endpoints
  default: { limit: 100, windowMs: 60 * 1000 }, // 100 requests per minute
  // Admin endpoints - very strict
  admin: { limit: 10, windowMs: 60 * 1000 }, // 10 requests per minute
};

export async function withRateLimit(
  req: NextRequest,
  type: keyof typeof RATE_LIMIT_CONFIGS = "default",
  identifier?: string
) {
  const config = RATE_LIMIT_CONFIGS[type];
  
  // Use custom identifier or fall back to IP
  const key = identifier || `api:${type}:${getClientIP(req)}`;
  
  const { ok, retryAfterMs } = await rateLimit(key, config.limit, config.windowMs);
  
  if (!ok) {
    return {
      limited: true,
      response: Response.json(
        { 
          error: "Zbyt wiele żądań. Spróbuj ponownie za chwilę.",
          retryAfter: Math.ceil(retryAfterMs / 1000)
        }, 
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil(retryAfterMs / 1000).toString(),
            'X-RateLimit-Limit': config.limit.toString(),
            'X-RateLimit-Window': (config.windowMs / 1000).toString(),
          }
        }
      )
    };
  }
  
  return { limited: false };
}

export async function withAuthAndRateLimit(
  req: NextRequest,
  type: keyof typeof RATE_LIMIT_CONFIGS = "default"
) {
  // First check rate limit
  const rateLimitResult = await withRateLimit(req, type);
  if (rateLimitResult.limited) {
    return rateLimitResult;
  }
  
  // Then check authentication
  const session = await auth();
  if (!session?.user?.id) {
    return {
      unauthorized: true,
      response: Response.json({ error: "Unauthorized" }, { status: 401 })
    };
  }
  
  return { 
    userId: session.user.id as string,
    session 
  };
}

function getClientIP(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    req.headers.get("x-client-ip") ??
    "unknown"
  );
}

// Helper to determine endpoint type from URL
export function getEndpointTypeFromPath(path: string): keyof typeof RATE_LIMIT_CONFIGS {
  if (path.includes("/auth/") || path.includes("/register") || path.includes("/login")) {
    return "auth";
  }
  if (path.includes("/ai-") || path.includes("/groq")) {
    return "ai";
  }
  if (path.includes("/admin/")) {
    return "admin";
  }
  return "default";
}
