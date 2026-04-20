import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getLevel } from "@/lib/levels";
import { updateTaskSchema, validateRequest } from "@/lib/validations";

const VALID_RECURRING_RULES = ["daily", "weekly", "workdays"];

function getNextDueDate(rule: string, from: Date): Date | null {
  if (!VALID_RECURRING_RULES.includes(rule)) {
    return null;
  }
  
  const next = new Date(from);
  if (rule === "daily") {
    next.setDate(next.getDate() + 1);
  } else if (rule === "weekly") {
    next.setDate(next.getDate() + 7);
  } else if (rule === "workdays") {
    do { next.setDate(next.getDate() + 1); } while (next.getDay() === 0 || next.getDay() === 6);
  }
  next.setHours(23, 59, 0, 0);
  return next;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;
  const { id } = await params;

  const validation = await validateRequest(req, updateTaskSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { status } = validation.data!;

  const task = await db.task.findFirst({
    where: { id, userId },
    include: { subtasks: { orderBy: { order: "asc" } } },
  });

  if (!task) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await db.task.update({
    where: { id },
    data: { status },
  });

  let levelUp = false;
  let newLevel = 1;
  let xpGained = 0;
  const bonuses: string[] = [];

  if (status === "DONE") {
    xpGained = task.xpValue;

    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    // Bonus: 2x XP w niedzielę (0 = niedziela)
    const isSunday = now.getDay() === 0;
    if (isSunday) { xpGained *= 2; bonuses.push("2x XP Niedziela! 🌟"); }

    // Critical: Atomic XP/streak update in transaction to prevent race conditions
    const { updatedStats, oldLevel } = await db.$transaction(async (tx) => {
      // Lock row for update - read within transaction
      const currentStats = await tx.userStats.findUnique({ where: { userId } });
      const oldLevel = currentStats ? getLevel(currentStats.totalXP) : 1;

      // Bonus: +5 XP za pierwsze ukończone zadanie dnia
      const lastActive = currentStats?.lastActiveDate ? new Date(currentStats.lastActiveDate) : null;
      const lastActiveDay = lastActive ? new Date(lastActive) : null;
      if (lastActiveDay) lastActiveDay.setHours(0, 0, 0, 0);
      const isFirstToday = !lastActiveDay || lastActiveDay.getTime() < today.getTime();
      let finalXpGained = xpGained;
      if (isFirstToday) { finalXpGained += 5; bonuses.push("+5 XP Pierwszy krok dnia! ⭐"); }

      // Calculate streak with freeze consideration
      let newStreak = currentStats?.streakDays ?? 0;
      if (currentStats?.lastActiveDate) {
        const last = new Date(currentStats.lastActiveDate);
        last.setHours(0, 0, 0, 0);
        const diffDays = Math.floor((today.getTime() - last.getTime()) / 86400000);
        const freezeActive = currentStats.streakFreezeUntil && currentStats.streakFreezeUntil > now;
        if (diffDays === 1) {
          newStreak += 1;
        } else if (diffDays > 1) {
          newStreak = freezeActive ? newStreak : 1;
        }
      } else {
        newStreak = 1;
      }

      const updatedStats = await tx.userStats.upsert({
        where: { userId },
        create: { userId, totalXP: finalXpGained, streakDays: 1, lastActiveDate: new Date() },
        update: { totalXP: { increment: finalXpGained }, streakDays: newStreak, lastActiveDate: new Date() },
      });

      return { updatedStats, oldLevel };
    }, { isolationLevel: "Serializable" });

    newLevel = getLevel(updatedStats.totalXP);
    if (newLevel > oldLevel) levelUp = true;

    // Recurring: klonuj zadanie z nową datą (w transakcji dla atomowości)
    if (task.recurringRule && !task.parentTaskId) {
      const nextDue = getNextDueDate(task.recurringRule, now);
      if (nextDue) {
        await db.$transaction(async (tx) => {
          await tx.task.create({
            data: {
              userId,
              title: task.title,
              priority: task.priority,
              tags: task.tags,
              recurringRule: task.recurringRule,
              dueDate: nextDue,
              xpValue: task.xpValue,
              subtasks: task.subtasks.length ? {
                create: task.subtasks.map((s: { title: string; estimatedMinutes: number | null }, i: number) => ({
                  userId,
                  title: s.title,
                  estimatedMinutes: s.estimatedMinutes,
                  order: i,
                })),
              } : undefined,
            },
          });
        });
      }
    }
  }

  return Response.json({ ...updated, xpGained, levelUp, newLevel, bonuses, recurring: !!(task.recurringRule && !task.parentTaskId) });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const task = await db.task.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!task) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  await db.task.update({ where: { id }, data: { deletedAt: new Date() } });

  return Response.json({ ok: true });
}
