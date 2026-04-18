import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tasks = await db.task.findMany({
    where: { userId: session.user.id, parentTaskId: null },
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
  const { title, steps, projectId, dueDate, priority, tag, recurringRule } = await req.json();

  if (!title?.trim()) {
    return Response.json({ error: "Tytuł jest wymagany." }, { status: 400 });
  }

  const priorityMap: Record<string, string> = {
    LOW: "LOW", NORMAL: "NORMAL", MEDIUM: "NORMAL", HIGH: "HIGH", URGENT: "HIGH",
  };
  const resolvedPriority = priorityMap[priority?.toUpperCase?.()] ?? "NORMAL";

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
            create: steps.map((s: { title: string; estimatedMinutes?: number }, i: number) => ({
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
