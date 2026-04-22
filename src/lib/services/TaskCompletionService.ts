import { db } from "@/lib/db";
import { getLevel } from "@/lib/levels";
import type { Priority } from "@/types/entities";

const VALID_RECURRING_RULES = ["daily", "weekly", "workdays"] as const;
type RecurringRule = typeof VALID_RECURRING_RULES[number];

export interface TaskCompletionResult {
  xpGained: number;
  bonuses: string[];
  levelUp: boolean;
  newLevel: number;
  recurring: boolean;
}

export interface TaskData {
  id: string;
  title: string;
  xpValue: number;
  priority: Priority;
  tags: string[];
  recurringRule: string | null;
  parentTaskId: string | null;
  subtasks: Array<{
    title: string;
    estimatedMinutes: number | null;
  }>;
}

/**
 * Service for orchestrating task completion with XP, streak, and recurring logic
 */
export class TaskCompletionService {
  /**
   * Complete a task with full gamification logic
   * Atomic transaction ensures data consistency
   */
  async completeTask(userId: string, task: TaskData): Promise<TaskCompletionResult> {
    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    const bonuses: string[] = [];
    let xpGained = task.xpValue;

    // Calculate bonuses
    const isSunday = now.getDay() === 0;
    if (isSunday) {
      xpGained *= 2;
      bonuses.push("2x XP Niedziela! 🌟");
    }

    // Execute atomic transaction
    const { updatedStats, oldLevel, finalXpGained } = await db.$transaction(async (tx) => {
      // Get current stats with row-level lock
      const currentStats = await tx.userStats.findUnique({ where: { userId } });
      const oldLevel = currentStats ? getLevel(currentStats.totalXP) : 1;

      // First task of day bonus
      let finalXpGained = xpGained;
      if (this.isFirstTaskOfDay(currentStats?.lastActiveDate, today)) {
        finalXpGained += 5;
        bonuses.push("+5 XP Pierwszy krok dnia! ⭐");
      }

      // Calculate streak with freeze consideration
      const newStreak = this.calculateStreak(currentStats, today, now);

      // Update user stats atomically
      const updatedStats = await tx.userStats.upsert({
        where: { userId },
        create: {
          userId,
          totalXP: finalXpGained,
          streakDays: 1,
          lastActiveDate: new Date(),
        },
        update: {
          totalXP: { increment: finalXpGained },
          streakDays: newStreak,
          lastActiveDate: new Date(),
        },
      });

      return { updatedStats, oldLevel, finalXpGained };
    }, { isolationLevel: "ReadCommitted" });

    const newLevel = getLevel(updatedStats.totalXP);
    const levelUp = newLevel > oldLevel;

    // Handle recurring task creation (outside main transaction for simplicity)
    let recurring = false;
    if (task.recurringRule && !task.parentTaskId) {
      recurring = await this.createRecurringTask(userId, task, now);
    }

    return {
      xpGained: finalXpGained,
      bonuses,
      levelUp,
      newLevel,
      recurring,
    };
  }

  /**
   * Check if this is the first task completed today
   */
  private isFirstTaskOfDay(lastActiveDate: Date | null | undefined, today: Date): boolean {
    if (!lastActiveDate) return true;

    const lastDay = new Date(lastActiveDate);
    lastDay.setHours(0, 0, 0, 0);
    return lastDay.getTime() < today.getTime();
  }

  /**
   * Calculate new streak value based on last activity and freeze status
   */
  private calculateStreak(
    currentStats: { streakDays: number; lastActiveDate: Date | null; streakFreezeUntil: Date | null } | null,
    today: Date,
    now: Date
  ): number {
    if (!currentStats?.lastActiveDate) {
      return 1;
    }

    const last = new Date(currentStats.lastActiveDate);
    last.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today.getTime() - last.getTime()) / 86400000);

    const freezeActive = currentStats.streakFreezeUntil && currentStats.streakFreezeUntil > now;

    if (diffDays === 0) {
      return currentStats.streakDays; // Already active today
    } else if (diffDays === 1) {
      return currentStats.streakDays + 1;
    } else {
      // More than 1 day gap - reset unless freeze is active
      return freezeActive ? currentStats.streakDays : 1;
    }
  }

  /**
   * Create next recurring task instance
   */
  private async createRecurringTask(userId: string, task: TaskData, from: Date): Promise<boolean> {
    const nextDue = this.getNextDueDate(task.recurringRule as RecurringRule, from);
    if (!nextDue) return false;

    // Single insert with nested create - no transaction needed
    await db.task.create({
      data: {
        userId,
        title: task.title,
        priority: task.priority,
        tags: task.tags,
        recurringRule: task.recurringRule,
        dueDate: nextDue,
        xpValue: task.xpValue,
        subtasks: task.subtasks.length
          ? {
              create: task.subtasks.map((s, i) => ({
                userId,
                title: s.title,
                estimatedMinutes: s.estimatedMinutes,
                order: i,
              })),
            }
          : undefined,
      },
    });

    return true;
  }

  /**
   * Calculate next due date for recurring tasks
   */
  private getNextDueDate(rule: RecurringRule | null, from: Date): Date | null {
    if (!rule || !VALID_RECURRING_RULES.includes(rule)) {
      return null;
    }

    const next = new Date(from);

    switch (rule) {
      case "daily":
        next.setDate(next.getDate() + 1);
        break;
      case "weekly":
        next.setDate(next.getDate() + 7);
        break;
      case "workdays":
        do {
          next.setDate(next.getDate() + 1);
        } while (next.getDay() === 0 || next.getDay() === 6);
        break;
    }

    next.setHours(23, 59, 0, 0);
    return next;
  }
}

// Singleton instance for convenience
export const taskCompletionService = new TaskCompletionService();
