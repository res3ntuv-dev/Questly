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

// Lua script: atomically increment and set TTL only on first call.
// Prevents the race condition where INCR succeeds but EXPIRE never runs.
const RATE_LIMIT_SCRIPT = `
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local count = redis.call('INCR', key)
if count == 1 then
  redis.call('EXPIRE', key, window)
end
local ttl = redis.call('TTL', key)
return {count, ttl}
`;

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

    const result = await redis.eval(RATE_LIMIT_SCRIPT, 1, redisKey, limit, windowSec) as [number, number];
    const [count, ttl] = result;

    if (count > limit) {
      return { ok: false, retryAfterMs: Math.max(ttl, 0) * 1000 };
    }

    return { ok: true, retryAfterMs: 0 };
  } catch {
    // Redis error — fall back to in-memory rate limiting
    return fallbackRateLimit(key, limit, windowMs);
  }
}
