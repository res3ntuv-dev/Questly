import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getLevel } from "@/lib/levels";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stats = await db.userStats.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id },
    update: {},
  });

  const level = getLevel(stats.totalXP);

  let daysSinceLastActive = 0;
  if (stats.lastActiveDate) {
    const now = new Date();
    const diff = now.getTime() - stats.lastActiveDate.getTime();
    daysSinceLastActive = Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  return Response.json({
    totalXP: stats.totalXP,
    level,
    streakDays: stats.streakDays,
    daysSinceLastActive,
    lastActiveDate: stats.lastActiveDate,
  });
}
