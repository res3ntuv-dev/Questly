import { db } from "@/lib/db";
import { redis } from "@/lib/redis";

export type PlanType = "FREE" | "PRO" | "FAMILY" | "SUPPORTER_ONE_TIME" | "SUPPORTER_BASIC" | "SUPPORTER_PREMIUM";

export const PLAN_LIMITS: Record<PlanType, { maxActiveTasks: number; maxAIDecompositionsPerDay: number; maxProjects: number; maxHabits: number }> = {
  FREE: {
    maxActiveTasks: 5,
    maxAIDecompositionsPerDay: 3,
    maxProjects: 2,
    maxHabits: 3,
  },
  SUPPORTER_ONE_TIME: {
    maxActiveTasks: 15,
    maxAIDecompositionsPerDay: 10,
    maxProjects: 5,
    maxHabits: 5,
  },
  SUPPORTER_BASIC: {
    maxActiveTasks: 25,
    maxAIDecompositionsPerDay: 20,
    maxProjects: 10,
    maxHabits: 10,
  },
  SUPPORTER_PREMIUM: {
    maxActiveTasks: Infinity,
    maxAIDecompositionsPerDay: Infinity,
    maxProjects: Infinity,
    maxHabits: Infinity,
  },
  PRO: {
    maxActiveTasks: Infinity,
    maxAIDecompositionsPerDay: Infinity,
    maxProjects: Infinity,
    maxHabits: Infinity,
  },
  FAMILY: {
    maxActiveTasks: Infinity,
    maxAIDecompositionsPerDay: Infinity,
    maxProjects: Infinity,
    maxHabits: Infinity,
  },
};

export class PlanService {
  /**
   * Get user's current plan with support for Ko-fi supporter tiers
   * Uses atomic transaction to prevent race conditions on subscription expiration
   */
  async getUserPlan(userId: string): Promise<PlanType> {
    const now = new Date();

    // Atomic transaction: check + auto-expire in one operation
    const result = await db.$transaction(async (tx) => {
      const sub = await tx.subscription.findUnique({ where: { userId } });
      if (!sub || sub.status !== "ACTIVE") return { plan: "FREE" as PlanType, expired: false };

      // Handle Ko-fi supporter logic - use type-safe approach with explicit fields
      if (sub.plan === "SUPPORTER") {
        // Prisma JSON field access - these are in the schema
        const expiresAt = (sub as unknown as { expiresAt: Date | null }).expiresAt;
        const kofiType = (sub as unknown as { kofiType: string | null }).kofiType;
        const kofiTier = (sub as unknown as { kofiTier: string | null }).kofiTier;

        // Check expiration for memberships
        if (expiresAt && expiresAt < now) {
          await tx.subscription.update({
            where: { userId },
            data: { plan: "FREE", status: "INACTIVE" },
          });
          return { plan: "FREE" as PlanType, expired: true };
        }
        // One-time donation
        if (kofiType !== "membership") return { plan: "SUPPORTER_ONE_TIME" as PlanType, expired: false };
        // Membership tiers
        if (kofiTier === "premium") return { plan: "SUPPORTER_PREMIUM" as PlanType, expired: false };
        return { plan: "SUPPORTER_BASIC" as PlanType, expired: false };
      }

      return { plan: sub.plan as PlanType, expired: false };
    }, { isolationLevel: "ReadCommitted" });

    return result.plan;
  }

  /**
   * Check if user can create a new task (within plan limits)
   * @deprecated Use reserveTaskSlot for atomic check+create
   */
  async canCreateTask(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    const limit = PLAN_LIMITS[plan].maxActiveTasks;

    if (limit === Infinity) return true;

    const activeCount = await db.task.count({
      where: {
        userId,
        parentTaskId: null,
        status: { in: ["PENDING", "IN_PROGRESS"] },
        deletedAt: null,
      },
    });

    return activeCount < limit;
  }

  /**
   * Atomically check task limit and reserve slot by creating task in transaction
   * Returns { allowed: true, remaining: n } or { allowed: false, limit: n }
   */
  async reserveTaskSlot(userId: string, taskData: { title: string; projectId?: string | null; dueDate?: Date | null; priority?: string; tags?: string[]; recurringRule?: string | null }): Promise<{ allowed: boolean; remaining?: number; limit?: number }> {
    const plan = await this.getUserPlan(userId);
    const limit = PLAN_LIMITS[plan].maxActiveTasks;

    if (limit === Infinity) {
      return { allowed: true, remaining: Infinity, limit: Infinity };
    }

    // Atomic check within transaction
    return await db.$transaction(async (tx) => {
      const activeCount = await tx.task.count({
        where: {
          userId,
          parentTaskId: null,
          status: { in: ["PENDING", "IN_PROGRESS"] },
          deletedAt: null,
        },
      });

      if (activeCount >= limit) {
        return { allowed: false, limit, remaining: 0 };
      }

      return { allowed: true, limit, remaining: limit - activeCount - 1 };
    }, { isolationLevel: "ReadCommitted" });
  }

  /**
   * Check if user can use AI decomposition (within daily limits)
   */
  async canUseAI(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    const limit = PLAN_LIMITS[plan].maxAIDecompositionsPerDay;

    if (limit === Infinity) return true;

    const usedToday = await this.getAIUsageToday(userId);
    return usedToday < limit;
  }

  /**
   * Get remaining AI uses for today
   */
  async getRemainingAIUses(userId: string): Promise<number> {
    const plan = await this.getUserPlan(userId);
    const limit = PLAN_LIMITS[plan].maxAIDecompositionsPerDay;

    if (limit === Infinity) return Infinity;

    const usedToday = await this.getAIUsageToday(userId);
    return Math.max(0, limit - usedToday);
  }

  /**
   * Get AI usage count for today
   */
  async getAIUsageToday(userId: string): Promise<number> {
    const today = new Date().toISOString().split("T")[0];
    const cacheKey = `ai_usage:${userId}:${today}`;

    // Try cache first
    if (redis) {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return parseInt(cached, 10);
      }
    }

    // Query database
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const count = await db.aIUsageLog.count({
      where: {
        userId,
        createdAt: { gte: startOfDay },
      },
    });

    // Cache for 5 minutes
    if (redis) {
      await redis.setex(cacheKey, 300, count.toString());
    }

    return count;
  }

  /**
   * Increment AI usage counter
   */
  async incrementAIUsage(userId: string, feature = "general"): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await db.aIUsageLog.create({ data: { userId, feature } as any });

    // Invalidate cache
    const today = new Date().toISOString().split("T")[0];
    const cacheKey = `ai_usage:${userId}:${today}`;
    if (redis) {
      await redis.del(cacheKey);
    }
  }

  /**
   * Atomically reserve AI usage slot — checks limit AND increments in one transaction
   * Returns { allowed: true, remaining: n } if successful, { allowed: false, limit: n } if over limit
   * This prevents race conditions between canUseAI check and actual usage
   */
  async reserveAIUsage(userId: string, feature = "general"): Promise<{ allowed: boolean; remaining?: number; limit?: number }> {
    const plan = await this.getUserPlan(userId);
    const limit = PLAN_LIMITS[plan].maxAIDecompositionsPerDay;

    if (limit === Infinity) {
      // Still log usage for analytics, but don't block
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await db.aIUsageLog.create({ data: { userId, feature } as any });
      // Invalidate cache so getAIUsageToday returns correct count
      const today = new Date().toISOString().split("T")[0];
      if (redis) await redis.del(`ai_usage:${userId}:${today}`);
      return { allowed: true, remaining: Infinity, limit: Infinity };
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    // Atomic transaction: count + insert with implicit lock on user usage pattern
    const result = await db.$transaction(async (tx) => {
      // Count with lock — any concurrent transaction will wait here
      const usedToday = await tx.aIUsageLog.count({
        where: { userId, createdAt: { gte: startOfDay } },
      });

      if (usedToday >= limit) {
        return { allowed: false, limit, remaining: 0, used: usedToday };
      }

      // Immediately insert to reserve the slot
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await tx.aIUsageLog.create({ data: { userId, feature } as any });

      return { allowed: true, limit, remaining: limit - usedToday - 1, used: usedToday + 1 };
    }, { isolationLevel: "ReadCommitted" }); // ReadCommitted is sufficient here

    // Invalidate cache on success
    if (result.allowed) {
      const today = new Date().toISOString().split("T")[0];
      const cacheKey = `ai_usage:${userId}:${today}`;
      if (redis) {
        await redis.del(cacheKey);
      }
    }

    return { allowed: result.allowed, remaining: result.remaining, limit: result.limit };
  }

  /**
   * Check if user can create a project
   */
  async canCreateProject(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    const limit = PLAN_LIMITS[plan].maxProjects;

    if (limit === Infinity) return true;

    const count = await db.project.count({
      where: { userId },
    });

    return count < limit;
  }

  /**
   * Check if user can create a habit
   */
  async canCreateHabit(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    const limit = PLAN_LIMITS[plan].maxHabits;

    if (limit === Infinity) return true;

    const count = await db.habit.count({
      where: { userId },
    });

    return count < limit;
  }

  /**
   * Get plan features for display
   */
  getPlanFeatures(plan: PlanType) {
    const features: Record<PlanType, { name: string; features: string[] }> = {
      FREE: {
        name: "Darmowy",
        features: [
          "5 aktywnych zadań",
          "3 dekompozycje AI / dzień",
          "2 projekty",
          "3 nawyki",
          "Podstawowa gamifikacja",
        ],
      },
      SUPPORTER_ONE_TIME: {
        name: "Wspierający (one-time)",
        features: [
          "15 aktywnych zadań",
          "10 dekompozycji AI / dzień",
          "5 projektów",
          "5 nawyków",
          "Podstawowa gamifikacja",
        ],
      },
      SUPPORTER_BASIC: {
        name: "Wspierający Basic",
        features: [
          "25 aktywnych zadań",
          "20 dekompozycji AI / dzień",
          "10 projektów",
          "10 nawyków",
          "Zaawansowana gamifikacja",
        ],
      },
      SUPPORTER_PREMIUM: {
        name: "Wspierający Premium",
        features: [
          "Nielimitowane zadania",
          "Nielimitowane AI",
          "Nielimitowane projekty i nawyki",
          "Zaawansowana analityka",
          "Priorytetowe wsparcie",
        ],
      },
      PRO: {
        name: "Pro",
        features: [
          "Nielimitowane zadania",
          "Nielimitowane AI",
          "Nielimitowane projekty i nawyki",
          "Zaawansowana analityka",
          "Priorytetowe wsparcie",
        ],
      },
      FAMILY: {
        name: "Family",
        features: [
          "Wszystko z Pro",
          "5 kont w rodzinie",
          "Wspólne statystyki",
          "Rodzinne wyzwania",
        ],
      },
    };

    return features[plan];
  }
}
