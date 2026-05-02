import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const habit = await db.habit.findFirst({ where: { id, userId: session.user.id as string } });
  if (!habit) return Response.json({ error: "Not found" }, { status: 404 });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existing = await db.habitLog.findUnique({ where: { habitId_date: { habitId: id, date: today } } });
  if (existing) {
    await db.habitLog.delete({ where: { id: existing.id } });
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const hadYesterday = await db.habitLog.findUnique({ where: { habitId_date: { habitId: id, date: yesterday } } });
    await db.habit.update({
      where: { id },
      data: { streakDays: Math.max(0, hadYesterday ? habit.streakDays - 1 : 0), lastLogDate: hadYesterday ? yesterday : null },
    });
    return Response.json({ toggled: false });
  }

  await db.habitLog.create({ data: { habitId: id, date: today } });

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const hadYesterday = await db.habitLog.findUnique({ where: { habitId_date: { habitId: id, date: yesterday } } });

  const newStreak = hadYesterday ? habit.streakDays + 1 : 1;
  const newBest = Math.max(habit.bestStreak, newStreak);
  await db.habit.update({
    where: { id },
    data: { streakDays: newStreak, bestStreak: newBest, lastLogDate: today },
  });

  // Award XP for logging a habit
  const HABIT_XP = 5;
  await db.userStats.upsert({
    where: { userId: session.user.id as string },
    create: { userId: session.user.id as string, totalXP: HABIT_XP },
    update: { totalXP: { increment: HABIT_XP } },
  });

  return Response.json({ toggled: true, streakDays: newStreak, xpGained: HABIT_XP });
}
