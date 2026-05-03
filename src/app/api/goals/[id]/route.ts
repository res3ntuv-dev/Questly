import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const { title, description, emoji, color, targetDate, status, progress } = await req.json();

    const goal = await db.goal.updateMany({
      where: { id, userId: session.user.id as string },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description }),
        ...(emoji !== undefined && { emoji }),
        ...(color !== undefined && { color }),
        ...(targetDate !== undefined && { targetDate: targetDate ? new Date(targetDate) : null }),
        ...(status !== undefined && { status }),
        ...(progress !== undefined && { progress }),
      },
    });

    if (goal.count === 0) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[PATCH /api/goals/:id]", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    await db.goal.updateMany({
      where: { id, userId: session.user.id as string },
      data: { status: "archived" },
    });
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/goals/:id]", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
