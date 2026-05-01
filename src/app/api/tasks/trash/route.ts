import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const tasks = await db.task.findMany({
    where: {
      userId: session.user.id,
      parentTaskId: null,
      deletedAt: { not: null, gte: thirtyDaysAgo },
    },
    orderBy: { deletedAt: "desc" },
    include: { subtasks: { orderBy: { order: "asc" } } },
  });

  return Response.json(tasks);
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { taskId, all } = body;

  if (all) {
    await db.task.deleteMany({
      where: { userId: session.user.id, deletedAt: { not: null } },
    });
    return Response.json({ ok: true });
  }

  if (taskId) {
    await db.task.deleteMany({
      where: { id: taskId, userId: session.user.id, deletedAt: { not: null } },
    });
    return Response.json({ ok: true });
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  await db.task.deleteMany({
    where: { userId: session.user.id, deletedAt: { not: null, lt: thirtyDaysAgo } },
  });

  return Response.json({ ok: true });
}
