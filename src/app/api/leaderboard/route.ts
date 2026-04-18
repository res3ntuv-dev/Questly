import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const myId = session.user.id;

    const [entries, myOptIn] = await Promise.all([
      db.userStats.findMany({
        where: { user: { leaderboardOptIn: true } },
        orderBy: { totalXP: "desc" },
        take: 20,
        select: {
          totalXP: true,
          level: true,
          streakDays: true,
          userId: true,
          user: { select: { name: true, email: true } },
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
        name: e.user.name ?? e.user.email.split("@")[0],
        totalXP: e.totalXP,
        level: e.level,
        streakDays: e.streakDays,
        isMe: e.userId === myId,
      })),
      myRank: myRank > 0 ? myRank : null,
      optIn: (myOptIn as { leaderboardOptIn?: boolean } | null)?.leaderboardOptIn ?? false,
    });
  } catch {
    return Response.json({ entries: [], myRank: null, optIn: false });
  }
}
