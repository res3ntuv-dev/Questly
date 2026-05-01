import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");
  if (!domain) return email;
  
  const maskedLocal = localPart.length > 2 
    ? localPart[0] + "***" + localPart[localPart.length - 1]
    : "***";
  return `${maskedLocal}@${domain}`;
}

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - 7); weekStart.setHours(0, 0, 0, 0);

  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 29);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    newTodayCount,
    newWeekCount,
    activeToday,
    activeMonth,
    totalTasksDone,
    tasksDoneToday,
    users,
    recentSignups,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { createdAt: { gte: todayStart } } }),
    db.user.count({ where: { createdAt: { gte: weekStart } } }),
    db.task.findMany({
      where: { status: "DONE", deletedAt: null, updatedAt: { gte: todayStart } },
      select: { userId: true },
      distinct: ["userId"],
    }),
    db.task.findMany({
      where: { status: "DONE", deletedAt: null, updatedAt: { gte: monthStart } },
      select: { userId: true },
      distinct: ["userId"],
    }),
    db.task.count({ where: { status: "DONE", deletedAt: null } }),
    db.task.count({ where: { status: "DONE", deletedAt: null, updatedAt: { gte: todayStart } } }),
    db.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        stats: { select: { totalXP: true, streakDays: true } },
        subscription: { select: { plan: true } },
        _count: { select: { tasks: { where: { status: "DONE", deletedAt: null } } } },
        tasks: {
          where: { status: "DONE", deletedAt: null },
          orderBy: { updatedAt: "desc" },
          take: 1,
          select: { updatedAt: true },
        },
      },
    }),
    db.user.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  // Build 30-day signup chart
  const signupsByDay: Record<string, number> = {};
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo);
    d.setDate(thirtyDaysAgo.getDate() + i);
    signupsByDay[d.toISOString().split("T")[0]] = 0;
  }
  for (const u of recentSignups) {
    const key = new Date(u.createdAt).toISOString().split("T")[0];
    if (key in signupsByDay) signupsByDay[key] = (signupsByDay[key] ?? 0) + 1;
  }
  const signupsChart = Object.entries(signupsByDay).map(([date, count]) => ({ date, count }));

  return Response.json({
    overview: {
      totalUsers,
      newToday: newTodayCount,
      newThisWeek: newWeekCount,
      activeToday: activeToday.length,
      activeThisMonth: activeMonth.length,
      totalTasksDone,
      tasksDoneToday,
    },
    signupsChart,
    users: users.map((u: typeof users[number]) => ({
      id: u.id,
      name: u.name ?? "—",
      email: maskEmail(u.email),
      createdAt: u.createdAt,
      totalXP: u.stats?.totalXP ?? 0,
      streakDays: u.stats?.streakDays ?? 0,
      tasksCompleted: u._count?.tasks ?? 0,
      lastActive: u.tasks[0]?.updatedAt ?? null,
      plan: u.subscription?.plan ?? "FREE",
    })),
  });
}
