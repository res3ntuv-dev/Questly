import Redis from "ioredis";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const globalForRedis = globalThis as unknown as { redis: any };

function createRedis() {
  if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL is not set");
  }
  return new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 3 });
}

export const redis: Redis = globalForRedis.redis ?? createRedis();

if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;
