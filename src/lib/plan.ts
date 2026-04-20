import { db } from "@/lib/db";
import { redis } from "@/lib/redis";

export const FREE_TASK_LIMIT = 5;
export const FREE_AI_DAILY_LIMIT = 3;

export async function getUserPlan(userId: string): Promise<"FREE" | "PRO" | "FAMILY"> {
  const sub = await db.subscription.findUnique({ where: { userId } });
  if (!sub || sub.status !== "ACTIVE") return "FREE";
  return sub.plan as "FREE" | "PRO" | "FAMILY";
}

export async function getActiveTasks(userId: string): Promise<number> {
  return db.task.count({
    where: { userId, parentTaskId: null, status: { in: ["PENDING", "IN_PROGRESS"] } },
  });
}

export async function getAIUsageToday(userId: string): Promise<number> {
  // Try Redis cache first for performance
  const cacheKey = `ai_usage:${userId}:${new Date().toISOString().split("T")[0]}`;
  if (redis) {
    const cached = await redis.get(cacheKey);
    if (cached) {
      return parseInt(cached, 10);
    }
  }
  
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const count = await db.aIUsageLog.count({
    where: { userId, createdAt: { gte: start } },
  });
  
  // Cache for 5 minutes
  if (redis) {
    await redis.setex(cacheKey, 300, count.toString());
  }
  
  return count;
}

export async function incrementAIUsage(userId: string): Promise<void> {
  await db.aIUsageLog.create({ data: { userId } });
  
  // Invalidate cache
  const cacheKey = `ai_usage:${userId}:${new Date().toISOString().split("T")[0]}`;
  if (redis) {
    await redis.del(cacheKey);
  }
}
