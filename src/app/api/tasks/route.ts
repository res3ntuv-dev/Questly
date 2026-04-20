import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getUserPlan, getActiveTasks, FREE_TASK_LIMIT } from "@/lib/plan";
import { createTaskSchema, validateRequest } from "@/lib/validations";
import type { Priority } from "@/types/entities";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tasks = await db.task.findMany({
    where: { userId: session.user.id, parentTaskId: null, deletedAt: null },
    include: { subtasks: { orderBy: { order: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(tasks);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user!.id as string;
  
  const validation = await validateRequest(req, createTaskSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { title, steps, projectId, dueDate, priority, tag, recurringRule } = validation.data!;

  const plan = await getUserPlan(userId);
  if (plan === "FREE") {
    const activeCount = await getActiveTasks(userId);
    if (activeCount >= FREE_TASK_LIMIT) {
      return Response.json(
        { error: "free_limit", message: `Plan Free pozwala na ${FREE_TASK_LIMIT} aktywnych zadań. Ukończ jedno lub przejdź na Pro.` },
        { status: 403 }
      );
    }
  }

  const priorityMap: Record<string, Priority> = {
    LOW: "LOW", NORMAL: "NORMAL", MEDIUM: "NORMAL", HIGH: "HIGH", URGENT: "URGENT",
  };
  const resolvedPriority = priorityMap[priority?.toUpperCase() ?? ""] ?? "NORMAL";

  const task = await db.task.create({
    data: {
      userId,
      title,
      projectId: projectId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      priority: resolvedPriority,
      tags: tag ? [tag] : [],
      recurringRule: recurringRule ?? null,
      subtasks: steps?.length
        ? {
            create: steps.map((s: { title: string; estimatedMinutes?: number | null }, i: number) => ({
              userId,
              title: s.title,
              estimatedMinutes: s.estimatedMinutes || null,
              order: i,
            })),
          }
        : undefined,
    },
    include: { subtasks: { orderBy: { order: "asc" } } },
  });

  return Response.json(task, { status: 201 });
}
