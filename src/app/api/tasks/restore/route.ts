import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { taskId } = await req.json();
  if (!taskId) return Response.json({ error: "taskId wymagany" }, { status: 400 });

  const task = await db.task.updateMany({
    where: { id: taskId, userId: session.user.id },
    data: { deletedAt: null, status: "PENDING" },
  });

  return Response.json({ ok: true, count: task.count });
}
