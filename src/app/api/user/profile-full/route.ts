import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ACHIEVEMENTS } from "@/lib/achievements";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  const [user, stats, aiContext, taskCount, recentTasks, shareToken, themeRow] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, image: true, createdAt: true, avatarBase64: true },
    }),
    db.userStats.findUnique({ where: { userId } }),
    db.aIContext.findUnique({ where: { userId } }),
    db.task.count({ where: { userId, status: "DONE" } }),
    db.task.findMany({
      where: { userId, parentTaskId: null },
      orderBy: { updatedAt: "desc" },
      take: 10,
      select: { id: true, title: true, status: true, createdAt: true, updatedAt: true, priority: true },
    }),
    db.shareToken.findUnique({ where: { userId } }),
    db.user.findUnique({ where: { id: userId }, select: { theme: true } }),
  ]);

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const unlockedAchievements = (stats as { unlockedAchievements?: string[] } | null)?.unlockedAchievements ?? [];

  return Response.json({
    user,
    stats: stats ?? { totalXP: 0, level: 1, streakDays: 0 },
    aiContext: aiContext?.contextJSON ?? "",
    completedTasks: taskCount,
    recentTasks,
    shareToken: shareToken?.token ?? null,
    theme: themeRow?.theme ?? "default",
    achievements: ACHIEVEMENTS.map((a) => ({
      ...a,
      check: undefined,
      unlocked: unlockedAchievements.includes(a.id),
    })),
  });
}
