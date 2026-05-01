import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// Cache leaderboard for 60 seconds to reduce DB load
export const revalidate = 60;

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const myId = session.user.id;
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode") === "weekly" ? "weekly" : "alltime";

    const myOptIn = await db.user.findUnique({
      where: { id: myId },
      select: { leaderboardOptIn: true },
    });

    if (mode === "weekly") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      // Sum XP gained in last 7 days per opted-in user
      const weeklyXP = await db.task.groupBy({
        by: ["userId"],
        where: {
          status: "DONE",
          deletedAt: null,
          updatedAt: { gte: weekAgo },
          user: { leaderboardOptIn: true },
        },
        _sum: { xpValue: true },
        orderBy: { _sum: { xpValue: "desc" } },
        take: 20,
      });

      // Fetch names + stats for those users
      const userIds = weeklyXP.map((r: { userId: string }) => r.userId);
      const users = await db.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, name: true },
      });
      const stats = await db.userStats.findMany({
        where: { userId: { in: userIds } },
        select: { userId: true, level: true, streakDays: true },
      });

      const nameMap = Object.fromEntries(users.map((u: { id: string; name: string | null }) => [u.id, u.name]));
      const statsMap = Object.fromEntries(stats.map((s: { userId: string; level: number; streakDays: number }) => [s.userId, s]));

      const entries = weeklyXP.map((r: { userId: string; _sum: { xpValue: number | null } }, i: number) => ({
        rank: i + 1,
        name: nameMap[r.userId] ?? "Anonimowy",
        totalXP: r._sum.xpValue ?? 0,
        level: (statsMap[r.userId] as { level: number } | undefined)?.level ?? 1,
        streakDays: (statsMap[r.userId] as { streakDays: number } | undefined)?.streakDays ?? 0,
        isMe: r.userId === myId,
      }));

      const myRank = entries.findIndex((e: { isMe: boolean }) => e.isMe) + 1;

      return Response.json({
        entries,
        myRank: myRank > 0 ? myRank : null,
        optIn: myOptIn?.leaderboardOptIn ?? false,
        mode: "weekly",
      });
    }

    // All-time mode (original)
    const entries = await db.userStats.findMany({
      where: { user: { leaderboardOptIn: true } },
      orderBy: { totalXP: "desc" },
      take: 20,
      select: {
        totalXP: true,
        level: true,
        streakDays: true,
        userId: true,
        user: { select: { name: true } },
      },
    });

    type Entry = (typeof entries)[number];
    const myRank = entries.findIndex((e: Entry) => e.userId === myId) + 1;

    return Response.json({
      entries: entries.map((e: Entry, i: number) => ({
        rank: i + 1,
        name: e.user.name ?? "Anonimowy",
        totalXP: e.totalXP,
        level: e.level,
        streakDays: e.streakDays,
        isMe: e.userId === myId,
      })),
      myRank: myRank > 0 ? myRank : null,
      optIn: myOptIn?.leaderboardOptIn ?? false,
      mode: "alltime",
    }, {
      headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
    });
  } catch {
    return Response.json({ entries: [], myRank: null, optIn: false });
  }
}
