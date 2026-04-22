/**
 * Plan module - thin wrapper around PlanService for backward compatibility
 * @deprecated Prefer importing directly from @/lib/services/PlanService
 */

import { PlanService, PlanType, PLAN_LIMITS } from "@/lib/services/PlanService";

// Singleton instance
const planService = new PlanService();

// Re-export types for backward compatibility
export type UserPlan = PlanType;
export type { PlanType };
export { PLAN_LIMITS };

// Export limit constants for backward compatibility
export const FREE_TASK_LIMIT = PLAN_LIMITS.FREE.maxActiveTasks;
export const FREE_AI_DAILY_LIMIT = PLAN_LIMITS.FREE.maxAIDecompositionsPerDay;
export const SUPPORTER_BASIC_TASK_LIMIT = PLAN_LIMITS.SUPPORTER_BASIC.maxActiveTasks;
export const SUPPORTER_BASIC_AI_DAILY_LIMIT = PLAN_LIMITS.SUPPORTER_BASIC.maxAIDecompositionsPerDay;
export const SUPPORTER_PREMIUM_TASK_LIMIT = PLAN_LIMITS.SUPPORTER_PREMIUM.maxActiveTasks;
export const SUPPORTER_PREMIUM_AI_DAILY_LIMIT = PLAN_LIMITS.SUPPORTER_PREMIUM.maxAIDecompositionsPerDay;
export const SUPPORTER_ONE_TIME_TASK_LIMIT = PLAN_LIMITS.SUPPORTER_ONE_TIME.maxActiveTasks;
export const SUPPORTER_ONE_TIME_AI_DAILY_LIMIT = PLAN_LIMITS.SUPPORTER_ONE_TIME.maxAIDecompositionsPerDay;

// Wrapper functions delegating to PlanService (Single Source of Truth)
export const getUserPlan = (userId: string) => planService.getUserPlan(userId);
// Alias for backward compatibility (PlanService uses canCreateTask which counts active tasks)
export const getActiveTasks = async (userId: string): Promise<number> => {
  const plan = await planService.getUserPlan(userId);
  const limit = PLAN_LIMITS[plan].maxActiveTasks;
  if (limit === Infinity) return 0; // Unlimited plans don't need counting for limits
  // Return the count logic from canCreateTask
  const { db } = await import("@/lib/db");
  return db.task.count({
    where: { userId, parentTaskId: null, status: { in: ["PENDING", "IN_PROGRESS"] }, deletedAt: null },
  });
};
export const getAIUsageToday = (userId: string) => planService.getAIUsageToday(userId);
export const incrementAIUsage = (userId: string) => planService.incrementAIUsage(userId);

// Legacy helper functions (kept for backward compatibility)
export function getTaskLimit(plan: UserPlan): number {
  return PLAN_LIMITS[plan].maxActiveTasks;
}

export function getAILimit(plan: UserPlan): number {
  return PLAN_LIMITS[plan].maxAIDecompositionsPerDay;
}
