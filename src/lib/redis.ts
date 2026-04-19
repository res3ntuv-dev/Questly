import Redis from "ioredis";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const globalForRedis = globalThis as unknown as { redis: Redis | null };

function createRedis(): Redis | null {
  if (!process.env.REDIS_URL) return null;
  return new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 3 });
}

export const redis: Redis | null = globalForRedis.redis ?? createRedis();

if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;
