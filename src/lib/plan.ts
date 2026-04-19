import { db } from "@/lib/db";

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
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return db.aIUsageLog.count({
    where: { userId, createdAt: { gte: start } },
  });
}

export async function incrementAIUsage(userId: string): Promise<void> {
  await db.aIUsageLog.create({ data: { userId } });
}
