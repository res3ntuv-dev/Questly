import { ACHIEVEMENTS, type AchievementStats } from "./achievements";

export interface AchievementProgress {
  id: string;
  title: string;
  emoji: string;
  description: string;
  current: number;
  target: number;
  percentage: number;
  isComplete: boolean;
  color: string;
}

// Get progress for all achievements
export function getAchievementsProgress(
  stats: Partial<AchievementStats>
): AchievementProgress[] {
  const progress: AchievementProgress[] = [];

  for (const achievement of ACHIEVEMENTS) {
    const prog = getSingleProgress(achievement.id, stats);
    if (prog) {
      progress.push(prog);
    }
  }

  return progress.sort((a, b) => {
    // Sort: incomplete first, then by percentage descending
    if (a.isComplete !== b.isComplete) return a.isComplete ? 1 : -1;
    return b.percentage - a.percentage;
  });
}

// Get next 3 achievements to unlock (for dashboard widget)
export function getNextAchievements(
  stats: Partial<AchievementStats>,
  limit = 3
): AchievementProgress[] {
  const all = getAchievementsProgress(stats);
  return all.filter((a) => !a.isComplete).slice(0, limit);
}

// Get single achievement progress
function getSingleProgress(
  achievementId: string,
  stats: Partial<AchievementStats>
): AchievementProgress | null {
  const achievement = ACHIEVEMENTS.find((a) => a.id === achievementId);
  if (!achievement) return null;

  // Parse target from description or use known targets
  const target = getTargetForAchievement(achievementId);
  const current = getCurrentValue(achievementId, stats);
  const percentage = Math.min(100, Math.round((current / target) * 100));

  return {
    id: achievement.id,
    title: achievement.title,
    emoji: achievement.emoji,
    description: achievement.description,
    current,
    target,
    percentage,
    isComplete: percentage >= 100,
    color: achievement.color,
  };
}

// Known targets for achievements
function getTargetForAchievement(id: string): number {
  const targets: Record<string, number> = {
    first_step: 1,
    first_task: 1,
    early_bird: 50,
    streak_3: 3,
    streak_7: 7,
    streak_30: 30,
    streak_100: 100,
    xp_500: 500,
    xp_2000: 2000,
    xp_10000: 10000,
    level_5: 5,
    level_10: 10,
    tasks_10: 10,
    tasks_50: 50,
    crisis_hero: 1,
    checkin_7: 7,
  };
  return targets[id] ?? 1;
}

// Get current value for achievement type
function getCurrentValue(
  id: string,
  stats: Partial<AchievementStats>
): number {
  if (id.startsWith("streak_")) return stats.streakDays ?? 0;
  if (id.startsWith("xp_")) return stats.totalXP ?? 0;
  if (id.startsWith("level_")) return stats.level ?? 1;
  if (id.startsWith("tasks_")) return stats.tasksCompleted ?? 0;
  if (id === "first_step") return stats.stepsCompleted ?? 0;
  if (id === "first_task") return stats.tasksCompleted ?? 0;
  if (id === "early_bird") return stats.totalXP ?? 0;
  if (id === "crisis_hero") return stats.crisisUsed ?? 0;
  if (id === "checkin_7") return stats.checkinsCount ?? 0;
  return 0;
}
