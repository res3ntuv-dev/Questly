import { db } from "@/lib/db";
import { getLevel, getXPForNextLevel } from "@/lib/levels";
import { ACHIEVEMENTS } from "@/lib/achievements";

export interface XPResult {
  xpGained: number;
  bonuses: string[];
  isTaskComplete: boolean;
}

export class XPService {
  private readonly BASE_STEP_XP = 10;
  private readonly TASK_COMPLETION_XP = 50;
  private readonly STREAK_BONUS_MULTIPLIER = 0.1;
  private readonly ON_TIME_BONUS = 5;
  private readonly EARLY_BIRD_BONUS = 5;

  /**
   * Award XP for completing a step
   */
  async awardStepXP(
    userId: string, 
    params: { estimatedMinutes?: number | null; actualMinutes?: number }
  ): Promise<XPResult> {
    let xp = this.BASE_STEP_XP;
    const bonuses: string[] = [];

    // On-time bonus
    if (params.estimatedMinutes && params.actualMinutes !== undefined) {
      if (params.actualMinutes <= params.estimatedMinutes) {
        xp += this.ON_TIME_BONUS;
        bonuses.push("Na czas! +5 XP");
      }
    }

    // Early bird bonus (before 10 AM)
    const hour = new Date().getHours();
    if (hour < 10) {
      xp += this.EARLY_BIRD_BONUS;
      bonuses.push("Świeży start! +5 XP");
    }

    // Streak bonus
    const stats = await this.getOrCreateUserStats(userId);
    if (stats.streakDays > 0) {
      const streakBonus = Math.floor(xp * stats.streakDays * this.STREAK_BONUS_MULTIPLIER);
      xp += streakBonus;
      bonuses.push(`Pasa ${stats.streakDays}d! +${streakBonus} XP`);
    }

    // Update stats
    await db.userStats.update({
      where: { userId },
      data: {
        totalXP: { increment: xp },
        lastActiveDate: new Date(),
      },
    });

    return {
      xpGained: xp,
      bonuses,
      isTaskComplete: false,
    };
  }

  /**
   * Award XP for completing entire task
   */
  async awardTaskCompletionXP(userId: string): Promise<number> {
    await db.userStats.update({
      where: { userId },
      data: {
        totalXP: { increment: this.TASK_COMPLETION_XP },
      },
    });
    return this.TASK_COMPLETION_XP;
  }

  /**
   * Update user streak based on last activity
   */
  async updateStreak(userId: string): Promise<boolean> {
    const stats = await this.getOrCreateUserStats(userId);
    const now = new Date();
    const lastActive = stats.lastActiveDate;

    if (!lastActive) {
      await db.userStats.update({
        where: { userId },
        data: { streakDays: 1 },
      });
      return true;
    }

    const lastActiveDate = new Date(lastActive);
    lastActiveDate.setHours(0, 0, 0, 0);
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    const diffMs = today.getTime() - lastActiveDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return false;
    } else if (diffDays === 1) {
      await db.userStats.update({
        where: { userId },
        data: { streakDays: { increment: 1 } },
      });
      return true;
    } else {
      await db.userStats.update({
        where: { userId },
        data: { streakDays: 1 },
      });
      return true;
    }
  }

  /**
   * Get user stats with computed level
   */
  async getUserStats(userId: string) {
    const stats = await this.getOrCreateUserStats(userId);
    const level = getLevel(stats.totalXP);

    let daysSinceLastActive = 0;
    if (stats.lastActiveDate) {
      const now = new Date();
      const diff = now.getTime() - stats.lastActiveDate.getTime();
      daysSinceLastActive = Math.floor(diff / (1000 * 60 * 60 * 24));
    }

    return {
      totalXP: stats.totalXP,
      level,
      streakDays: stats.streakDays,
      daysSinceLastActive,
      xpForNextLevel: getXPForNextLevel(level),
      lastActiveDate: stats.lastActiveDate,
    };
  }

  /**
   * Activate streak freeze (spend XP to protect streak)
   */
  async activateStreakFreeze(userId: string): Promise<boolean> {
    const FREEZE_COST = 50;
    const stats = await this.getOrCreateUserStats(userId);

    if (stats.totalXP < FREEZE_COST) {
      return false;
    }

    // Check if freeze already active
    if (stats.streakFreezeUntil && new Date(stats.streakFreezeUntil) > new Date()) {
      return false;
    }

    // Deduct XP and set freeze
    await db.userStats.update({
      where: { userId },
      data: {
        totalXP: { decrement: FREEZE_COST },
        streakFreezeUntil: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    return true;
  }

  /**
   * Check if streak freeze is active
   */
  async isStreakFreezeActive(userId: string): Promise<boolean> {
    const stats = await db.userStats.findUnique({
      where: { userId },
    });

    if (!stats?.streakFreezeUntil) return false;
    return new Date(stats.streakFreezeUntil) > new Date();
  }

  /**
   * Check for newly unlocked achievements
   */
  async checkAchievements(userId: string, alreadyUnlocked: string[] = []) {
    const stats = await this.getOrCreateUserStats(userId);

    const achievementStats = {
      totalXP: stats.totalXP,
      level: getLevel(stats.totalXP),
      streakDays: stats.streakDays,
      tasksCompleted: 0, // Not tracked in current schema
      stepsCompleted: Math.floor(stats.totalXP / 10), // Estimate
      crisisUsed: 0, // Not tracked
      checkinsCount: 0, // Not tracked
    };

    const newAchievements = ACHIEVEMENTS.filter(
      (a) => !alreadyUnlocked.includes(a.id) && a.check(achievementStats)
    );

    return newAchievements;
  }

  private async getOrCreateUserStats(userId: string) {
    return db.userStats.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
  }
}
