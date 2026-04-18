import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getNewlyUnlocked, type AchievementStats } from "@/lib/achievements";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;

  try {
    const [stats, tasksCompleted, stepsCompleted, checkinsCount] = await Promise.all([
      db.userStats.findUnique({ where: { userId } }),
      db.task.count({ where: { userId, status: "DONE", parentTaskId: null } }),
      db.task.count({ where: { userId, status: "DONE", parentTaskId: { not: null } } }),
      db.dailyCheckin.count({ where: { userId } }),
    ]);

    if (!stats) return Response.json({ newAchievements: [] });

    const alreadyUnlocked = (stats as { unlockedAchievements?: string[] }).unlockedAchievements ?? [];

    const achievementStats: AchievementStats = {
      totalXP: stats.totalXP,
      level: stats.level,
      streakDays: stats.streakDays,
      tasksCompleted,
      stepsCompleted,
      crisisUsed: 0,
      checkinsCount,
    };

    const newlyUnlocked = getNewlyUnlocked(achievementStats, alreadyUnlocked);

    if (newlyUnlocked.length > 0) {
      await (db.userStats.update as (args: object) => Promise<unknown>)({
        where: { userId },
        data: {
          unlockedAchievements: {
            push: newlyUnlocked.map((a) => a.id),
          },
        },
      });
    }

    return Response.json({ newAchievements: newlyUnlocked });
  } catch {
    return Response.json({ newAchievements: [] });
  }
}
