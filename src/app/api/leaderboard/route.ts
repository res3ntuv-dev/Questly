import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// Cache leaderboard for 60 seconds to reduce DB load
export const revalidate = 60;

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const myId = session.user.id;

    // Optimized: Use index on totalXP, select minimal fields
    // Note: The filter on user.leaderboardOptIn requires a join but is limited to top 20
    const [entries, myOptIn] = await Promise.all([
      db.userStats.findMany({
        where: { user: { leaderboardOptIn: true } },
        orderBy: { totalXP: "desc" }, // Uses new index on totalXP
        take: 20,
        select: {
          totalXP: true,
          level: true,
          streakDays: true,
          userId: true,
          user: { select: { name: true, leaderboardOptIn: true } },
        },
      }),
      db.user.findUnique({
        where: { id: myId },
        select: { leaderboardOptIn: true },
      }),
    ]);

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
      optIn: (myOptIn as { leaderboardOptIn?: boolean } | null)?.leaderboardOptIn ?? false,
    }, {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    });
  } catch {
    return Response.json({ entries: [], myRank: null, optIn: false });
  }
}
