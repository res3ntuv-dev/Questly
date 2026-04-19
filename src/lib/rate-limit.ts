import { redis } from "@/lib/redis";

export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ ok: boolean; retryAfterMs: number }> {
  if (!redis) return { ok: true, retryAfterMs: 0 };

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
}
