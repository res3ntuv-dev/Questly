import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id as string;
  const fourWeeksAgo = new Date();
  fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

  const [user, stats, tasks, checkins, energyLogs] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { name: true, email: true, createdAt: true } }),
    db.userStats.findUnique({ where: { userId } }),
    db.task.findMany({
      where: { userId, parentTaskId: null, updatedAt: { gte: fourWeeksAgo } },
      include: { subtasks: true },
      orderBy: { updatedAt: "desc" },
    }),
    db.dailyCheckin.findMany({
      where: { userId, createdAt: { gte: fourWeeksAgo } },
      orderBy: { date: "asc" },
    }),
    db.energyLog.findMany({
      where: { userId, createdAt: { gte: fourWeeksAgo } },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const doneTasks = tasks.filter((t: typeof tasks[number]) => t.status === "DONE");
  const avgMood = checkins.length
    ? (checkins.reduce((s: number, c: typeof checkins[number]) => s + c.mood, 0) / checkins.length).toFixed(1)
    : null;
  const avgEnergy = energyLogs.length
    ? (energyLogs.reduce((s: number, e: typeof energyLogs[number]) => s + e.level, 0) / energyLogs.length).toFixed(1)
    : null;

  const weeklyXP: Record<string, number> = {};
  for (let i = 3; i >= 0; i--) {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - i * 7 - 6);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date();
    weekEnd.setDate(weekEnd.getDate() - i * 7);
    weekEnd.setHours(23, 59, 59, 999);
    const label = `Tydz. ${4 - i}`;
    const xp = doneTasks
      .filter((t: typeof tasks[number]) => new Date(t.updatedAt) >= weekStart && new Date(t.updatedAt) <= weekEnd)
      .reduce((s: number, t: typeof tasks[number]) => s + t.xpValue, 0);
    weeklyXP[label] = xp;
  }

  return Response.json({
    generatedAt: new Date().toISOString(),
    period: { from: fourWeeksAgo.toISOString(), to: new Date().toISOString() },
    user: { name: user?.name, email: user?.email, memberSince: user?.createdAt },
    summary: {
      totalXP: stats?.totalXP ?? 0,
      level: stats?.level ?? 1,
      streakDays: stats?.streakDays ?? 0,
      completedTasks: doneTasks.length,
      totalTasks: tasks.length,
      avgMood,
      avgEnergy,
      checkinCount: checkins.length,
    },
    weeklyXP,
    recentTasks: doneTasks.slice(0, 20).map((t: typeof tasks[number]) => ({
      title: t.title,
      completedAt: t.updatedAt,
      priority: t.priority,
      xp: t.xpValue,
      stepsCount: t.subtasks.length,
    })),
    moodHistory: checkins.map((c: typeof checkins[number]) => ({
      date: c.date,
      mood: c.mood,
      notes: c.notes,
    })),
    energyHistory: energyLogs.slice(-28).map((e: typeof energyLogs[number]) => ({
      date: e.createdAt,
      level: e.level,
      note: e.note,
    })),
  });
}
