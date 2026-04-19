import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);

  const activeCount = await db.userStats.count({
    where: {
      lastActiveDate: { gte: fifteenMinutesAgo },
      userId: { not: session.user.id as string },
    },
  });

  return Response.json({ activeCount });
}

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  await db.userStats.upsert({
    where: { userId: session.user.id as string },
    update: { lastActiveDate: new Date() },
    create: { userId: session.user.id as string, lastActiveDate: new Date() },
  });

  return Response.json({ ok: true });
}
