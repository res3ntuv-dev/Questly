import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getLevel } from "@/lib/levels";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure user exists in database (handles OAuth users that may not be synced)
    const existingUser = await db.user.findUnique({
      where: { id: session.user.id },
      select: { id: true },
    });

    if (!existingUser) {
      // Create user if they don't exist (e.g., OAuth session but no DB record)
      await db.user.create({
        data: {
          id: session.user.id,
          email: session.user.email || `${session.user.id}@placeholder.com`,
          name: session.user.name || "Użytkownik",
        },
      });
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
  } catch (err) {
    console.error("[GET /api/user/stats] Error:", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
