import { db } from "@/lib/db";
import { redis } from "@/lib/redis";

export type PlanType = "FREE" | "PRO" | "FAMILY";

export const PLAN_LIMITS = {
  FREE: {
    maxActiveTasks: 5,
    maxAIDecompositionsPerDay: 3,
    maxProjects: 2,
    maxHabits: 3,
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
   * Get user's current plan
   */
  async getUserPlan(userId: string): Promise<PlanType> {
    const sub = await db.subscription.findUnique({ where: { userId } });
    if (!sub || sub.status !== "ACTIVE") return "FREE";
    return sub.plan as PlanType;
  }

  /**
   * Check if user can create a new task (within plan limits)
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
  async incrementAIUsage(userId: string): Promise<void> {
    await db.aIUsageLog.create({
      data: { userId },
    });

    // Invalidate cache
    const today = new Date().toISOString().split("T")[0];
    const cacheKey = `ai_usage:${userId}:${today}`;
    if (redis) {
      await redis.del(cacheKey);
    }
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
    const features = {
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
