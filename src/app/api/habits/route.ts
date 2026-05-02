import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService } from "@/lib/services/PlanService";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const habits = await db.habit.findMany({
    where: { userId: session.user.id as string, archived: false },
    include: {
      logs: {
        where: { date: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
        orderBy: { date: "desc" },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return Response.json(habits);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { name, emoji, color, habitType, targetValue, stackAfterId } = await req.json();
  if (!name?.trim()) return Response.json({ error: "Nazwa jest wymagana." }, { status: 400 });

  const userId = session.user.id as string;

  // Check plan limits
  const planService = new PlanService();
  const canCreate = await planService.canCreateHabit(userId);
  if (!canCreate) {
    const plan = await planService.getUserPlan(userId);
    const limits = PlanService.prototype.getPlanFeatures(plan);
    return Response.json(
      { error: "habit_limit", message: `Osiągnąłeś limit nawyków w planie ${limits.name}.` },
      { status: 403 }
    );
  }

  const habit = await db.habit.create({
    data: {
      userId,
      name: name.trim(),
      emoji: emoji ?? "✅",
      color: color ?? "#FFE500",
      habitType: habitType ?? "boolean",
      targetValue: typeof targetValue === "number" ? targetValue : null,
      stackAfterId: stackAfterId ?? null,
    },
    include: { logs: true },
  });

  return Response.json(habit, { status: 201 });
}
