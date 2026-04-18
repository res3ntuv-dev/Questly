import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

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

  const level = Math.floor(stats.totalXP / 100) + 1;

  return Response.json({
    totalXP: stats.totalXP,
    level,
    streakDays: stats.streakDays,
  });
}
