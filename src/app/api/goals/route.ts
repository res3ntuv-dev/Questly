import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const goals = await db.goal.findMany({
      where: { userId: session.user.id as string, status: { not: "archived" } },
      include: {
        tasks: {
          where: { deletedAt: null, parentTaskId: null },
          select: { id: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return Response.json(goals);
  } catch (err) {
    console.error("[GET /api/goals]", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { title, description, emoji, color, targetDate } = await req.json();
    if (!title?.trim()) return Response.json({ error: "Tytuł jest wymagany" }, { status: 400 });

    const goal = await db.goal.create({
      data: {
        userId: session.user.id as string,
        title: title.trim(),
        description: description ?? "",
        emoji: emoji ?? "🎯",
        color: color ?? "#FFE500",
        targetDate: targetDate ? new Date(targetDate) : null,
      },
      include: { tasks: { select: { id: true, status: true } } },
    });
    return Response.json(goal, { status: 201 });
  } catch (err) {
    console.error("[POST /api/goals]", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
