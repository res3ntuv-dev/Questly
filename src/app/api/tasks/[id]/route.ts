import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { updateTaskSchema, validateRequest } from "@/lib/validations";
import { taskCompletionService, type TaskData } from "@/lib/services/TaskCompletionService";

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

  const { status, title, priority, dueDate, notes } = validation.data!;

  const task = await db.task.findFirst({
    where: { id, userId },
    include: { subtasks: { orderBy: { order: "asc" } } },
  });

  if (!task) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await db.task.update({
    where: { id },
    data: {
      ...(status !== undefined ? { status } : {}),
      ...(title !== undefined ? { title } : {}),
      ...(priority !== undefined ? { priority } : {}),
      ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
      ...(notes !== undefined ? { notes } : {}),
    },
  });

  let completionResult = {
    xpGained: 0,
    bonuses: [] as string[],
    levelUp: false,
    newLevel: 1,
    recurring: false,
  };

  // Delegate business logic to TaskCompletionService when task is marked as DONE
  if (status === "DONE") {
    const taskData: TaskData = {
      id: task.id,
      title: task.title,
      xpValue: task.xpValue,
      priority: task.priority,
      tags: task.tags,
      recurringRule: task.recurringRule,
      parentTaskId: task.parentTaskId,
      subtasks: task.subtasks.map(s => ({
        title: s.title,
        estimatedMinutes: s.estimatedMinutes,
      })),
    };

    completionResult = await taskCompletionService.completeTask(userId, taskData);
  }

  return Response.json({
    ...updated,
    xpGained: completionResult.xpGained,
    levelUp: completionResult.levelUp,
    newLevel: completionResult.newLevel,
    bonuses: completionResult.bonuses,
    recurring: completionResult.recurring,
  });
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
