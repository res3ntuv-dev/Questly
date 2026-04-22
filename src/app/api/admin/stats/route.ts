import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

function isAdmin(email: string | null | undefined) {
  const adminEmail = process.env.ADMIN_EMAIL;
  return adminEmail && email === adminEmail;
}

function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");
  if (!domain) return email;
  
  const maskedLocal = localPart.length > 2 
    ? localPart[0] + "***" + localPart[localPart.length - 1]
    : "***";
  return `${maskedLocal}@${domain}`;
}

export async function GET() {
  const session = await auth();
  if (!isAdmin(session?.user?.email)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - 7); weekStart.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    newTodayCount,
    newWeekCount,
    activeToday,
    activeMonth,
    totalTasksDone,
    tasksDoneToday,
    users,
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
      take: 50,
      include: {
        stats: { select: { totalXP: true, streakDays: true } },
        _count: { select: { tasks: { where: { status: "DONE", deletedAt: null } } } },
        tasks: {
          where: { status: "DONE", deletedAt: null },
          orderBy: { updatedAt: "desc" },
          take: 1,
          select: { updatedAt: true },
        },
      },
    }),
  ]);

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
    users: users.map((u: typeof users[number]) => ({
      id: u.id,
      name: u.name ?? "—",
      email: maskEmail(u.email),
      createdAt: u.createdAt,
      totalXP: u.stats?.totalXP ?? 0,
      streakDays: u.stats?.streakDays ?? 0,
      tasksCompleted: u._count?.tasks ?? 0,
      lastActive: u.tasks[0]?.updatedAt ?? null,
    })),
  });
}
