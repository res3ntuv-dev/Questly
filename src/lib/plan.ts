import { db } from "@/lib/db";
import { redis } from "@/lib/redis";

export const FREE_TASK_LIMIT = 5;
export const FREE_AI_DAILY_LIMIT = 3;

export const SUPPORTER_TASK_LIMIT = 15;
export const SUPPORTER_AI_DAILY_LIMIT = 10;

export const SUPPORTER_MEMBERSHIP_TASK_LIMIT = 999;
export const SUPPORTER_MEMBERSHIP_AI_DAILY_LIMIT = 999;

export type UserPlan = "FREE" | "PRO" | "FAMILY" | "SUPPORTER_ONE_TIME" | "SUPPORTER_MEMBERSHIP";

export async function getUserPlan(userId: string): Promise<UserPlan> {
  const sub = await db.subscription.findUnique({ where: { userId } });
  if (!sub || sub.status !== "ACTIVE") return "FREE";

  if (sub.plan === "SUPPORTER") {
    if (sub.expiresAt && sub.expiresAt < new Date()) {
      await db.subscription.update({
        where: { userId },
        data: { plan: "FREE", status: "INACTIVE" },
      });
      return "FREE";
    }
    return sub.kofiType === "membership" ? "SUPPORTER_MEMBERSHIP" : "SUPPORTER_ONE_TIME";
  }

  return sub.plan as "FREE" | "PRO" | "FAMILY";
}

export function getTaskLimit(plan: UserPlan): number {
  if (plan === "SUPPORTER_MEMBERSHIP") return SUPPORTER_MEMBERSHIP_TASK_LIMIT;
  if (plan === "SUPPORTER_ONE_TIME") return SUPPORTER_TASK_LIMIT;
  if (plan === "PRO" || plan === "FAMILY") return 999;
  return FREE_TASK_LIMIT;
}

export function getAILimit(plan: UserPlan): number {
  if (plan === "SUPPORTER_MEMBERSHIP") return SUPPORTER_MEMBERSHIP_AI_DAILY_LIMIT;
  if (plan === "SUPPORTER_ONE_TIME") return SUPPORTER_AI_DAILY_LIMIT;
  if (plan === "PRO" || plan === "FAMILY") return 999;
  return FREE_AI_DAILY_LIMIT;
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
