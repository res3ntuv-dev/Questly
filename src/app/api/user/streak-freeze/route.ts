import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const FREEZE_COST = 50;

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const stats = await db.userStats.findUnique({ where: { userId: session.user.id } });
    if (!stats) return Response.json({ active: false, canAfford: false, totalXP: 0 });

    const now = new Date();
    const s = stats as typeof stats & { streakFreezeUntil?: Date | null };
    const active = s.streakFreezeUntil ? s.streakFreezeUntil > now : false;

    return Response.json({
      active,
      canAfford: stats.totalXP >= FREEZE_COST,
      totalXP: stats.totalXP,
      streakDays: stats.streakDays,
      freezeUntil: s.streakFreezeUntil ?? null,
    });
  } catch {
    return Response.json({ active: false, canAfford: false, totalXP: 0 });
  }
}

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const userId = session.user.id;
    const stats = await db.userStats.findUnique({ where: { userId } });

    if (!stats || stats.totalXP < FREEZE_COST) {
      return Response.json({ error: "Za mało XP (potrzebujesz 50)" }, { status: 400 });
    }

    const now = new Date();
    const s = stats as typeof stats & { streakFreezeUntil?: Date | null };
    if (s.streakFreezeUntil && s.streakFreezeUntil > now) {
      return Response.json({ error: "Freeze już aktywny" }, { status: 400 });
    }

    const freezeUntil = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const updated = await (db.userStats.update as (args: object) => Promise<{ totalXP: number }>)({
      where: { userId },
      data: { totalXP: { decrement: FREEZE_COST }, streakFreezeUntil: freezeUntil },
    });

    return Response.json({ ok: true, freezeUntil, totalXP: updated.totalXP });
  } catch {
    return Response.json({ error: "DB nie jest zsynchronizowane — uruchom prisma db push" }, { status: 500 });
  }
}
