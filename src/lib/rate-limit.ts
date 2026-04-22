// In-memory fallback when Redis is unavailable
const fallbackMap = new Map<string, { count: number; resetTime: number }>();

// Periodically clean up stale fallback entries
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of fallbackMap.entries()) {
    if (now > v.resetTime) fallbackMap.delete(k);
  }
}, 60_000);

function fallbackRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: boolean; retryAfterMs: number } {
  const now = Date.now();
  const record = fallbackMap.get(key);

  if (!record || now > record.resetTime) {
    fallbackMap.set(key, { count: 1, resetTime: now + windowMs });
    return { ok: true, retryAfterMs: 0 };
  }

  if (record.count >= limit) {
    return { ok: false, retryAfterMs: record.resetTime - now };
  }

  record.count++;
  return { ok: true, retryAfterMs: 0 };
}

// Dynamic import of Redis to avoid bundling Node.js modules in Edge Runtime
async function getRedis() {
  if (typeof process === "undefined") return null;
  const { redis } = await import("@/lib/redis");
  return redis;
}

export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ ok: boolean; retryAfterMs: number }> {
  const redis = await getRedis();
  if (!redis) return fallbackRateLimit(key, limit, windowMs);

  try {
    const windowSec = Math.ceil(windowMs / 1000);
    const redisKey = `rl:${key}`;

    const count = await redis.incr(redisKey);
    if (count === 1) {
      await redis.expire(redisKey, windowSec);
    }

    if (count > limit) {
      const ttl = await redis.ttl(redisKey);
      return { ok: false, retryAfterMs: ttl * 1000 };
    }

    return { ok: true, retryAfterMs: 0 };
  } catch {
    // Redis error — fall back to in-memory rate limiting
    return fallbackRateLimit(key, limit, windowMs);
  }
}
