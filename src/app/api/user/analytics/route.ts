import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;
  const { searchParams } = new URL(req.url);
  const rawDays = parseInt(searchParams.get("days") ?? "30");
  const days = [7, 30, 90].includes(rawDays) ? rawDays : 30;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - days);

  const [doneTasks, checkins, stats, distractions] = await Promise.all([
    db.task.findMany({
      where: { userId, status: "DONE", deletedAt: null, updatedAt: { gte: thirtyDaysAgo } },
      select: { updatedAt: true, xpValue: true },
      orderBy: { updatedAt: "asc" },
    }),
    db.dailyCheckin.findMany({
      where: { userId, date: { gte: thirtyDaysAgo } },
      select: { date: true, mood: true },
      orderBy: { date: "asc" },
    }),
    db.userStats.findUnique({ where: { userId } }),
    db.distractionLog.findMany({
      where: { userId, createdAt: { gte: thirtyDaysAgo } },
      select: { type: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  // Distractions by type
  const distractionsByType: Record<string, number> = {};
  for (const d of distractions) {
    distractionsByType[d.type] = (distractionsByType[d.type] ?? 0) + 1;
  }

  // Distractions by day
  const distractionsByDay: Record<string, number> = {};
  for (const d of distractions) {
    const key = new Date(d.createdAt).toISOString().split("T")[0];
    distractionsByDay[key] = (distractionsByDay[key] ?? 0) + 1;
  }

  // Activity by hour of day (0-23)
  const byHour = Array(24).fill(0);
  for (const t of doneTasks) {
    const hour = new Date(t.updatedAt).getHours();
    byHour[hour]++;
  }

  // Tasks per day (last 30 days)
  const byDay: Record<string, number> = {};
  const xpByDay: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    byDay[key] = 0;
    xpByDay[key] = 0;
  }
  for (const t of doneTasks) {
    const key = new Date(t.updatedAt).toISOString().split("T")[0];
    if (key in byDay) {
      byDay[key]++;
      xpByDay[key] += t.xpValue;
    }
  }

  // Mood by day
  const moodByDay: Record<string, number> = {};
  for (const c of checkins) {
    const key = new Date(c.date).toISOString().split("T")[0];
    moodByDay[key] = c.mood;
  }

  // Best hour
  const bestHour = byHour.indexOf(Math.max(...byHour));

  // Total this week
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const thisWeek = doneTasks.filter((t: { updatedAt: Date }) => new Date(t.updatedAt) >= weekAgo).length;

  // Average tasks per active day
  const activeDays = Object.values(byDay).filter((v) => v > 0).length;
  const totalDone = doneTasks.length;
  const avgPerDay = activeDays > 0 ? Math.round((totalDone / activeDays) * 10) / 10 : 0;

  return Response.json({
    byHour,
    byDay,
    xpByDay,
    moodByDay,
    bestHour,
    thisWeek,
    avgPerDay,
    activeDays,
    totalXP: stats?.totalXP ?? 0,
    streakDays: stats?.streakDays ?? 0,
    distractionsByType,
    distractionsByDay,
    totalDistractions: distractions.length,
  });
}
