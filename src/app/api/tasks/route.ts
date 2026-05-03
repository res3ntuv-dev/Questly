import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService, PLAN_LIMITS } from "@/lib/services/PlanService";
import { createTaskSchema, validateRequest } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import type { Priority } from "@/types/entities";

const PAGE_SIZE = 50;

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { ok } = await rateLimit(`tasks_get:${session.user.id}`, 120, 60_000);
  if (!ok) return Response.json({ error: "Too many requests" }, { status: 429 });

  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get("cursor") ?? undefined;
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") ?? String(PAGE_SIZE), 10), 1), 200);

  try {
    const tasks = await db.task.findMany({
      where: { userId: session.user.id, parentTaskId: null, deletedAt: null },
      include: { subtasks: { orderBy: { order: "asc" } } },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = tasks.length > limit;
    const page = tasks.slice(0, limit);

    return Response.json({
      tasks: page,
      hasMore,
      nextCursor: hasMore ? page[page.length - 1].id : null,
    });
  } catch (err) {
    logger.apiError("/api/tasks GET", err, session.user.id);
    return Response.json({ error: "Błąd serwera" }, { status: 500 });
  }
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

  const { title, steps, projectId, dueDate, priority, tag, recurringRule, queue } = validation.data!;

  // If queue=true, save as QueuedTask (to be activated later)
  if (queue) {
    const queued = await db.queuedTask.create({
      data: {
        userId,
        title,
        priority: priority ?? "NORMAL",
        steps: steps ? steps : undefined,
        scheduledFor: dueDate ? dueDate.split("T")[0] : null,
      },
    });
    return Response.json(queued, { status: 201 });
  }

  const planService = new PlanService();
  const plan = await planService.getUserPlan(userId);
  const taskLimit = PLAN_LIMITS[plan].maxActiveTasks;

  const priorityMap: Record<string, Priority> = {
    LOW: "LOW", NORMAL: "NORMAL", HIGH: "HIGH", URGENT: "URGENT",
  };
  const resolvedPriority = priorityMap[priority?.toUpperCase() ?? ""] ?? "NORMAL";

  let task;
  try {
    task = await db.$transaction(async (tx) => {
    if (taskLimit !== Infinity) {
      const activeCount = await tx.task.count({
        where: { userId, parentTaskId: null, status: { in: ["PENDING", "IN_PROGRESS"] }, deletedAt: null },
      });
      if (activeCount >= taskLimit) {
        throw Object.assign(new Error("TASK_LIMIT"), { plan, taskLimit });
      }
    }
    return tx.task.create({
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
    }, { isolationLevel: "Serializable" });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "TASK_LIMIT") {
      const e = err as Error & { plan: string; taskLimit: number };
      return Response.json(
        { error: "free_limit", message: `Osiągnąłeś limit ${e.taskLimit} aktywnych zadań. Ukończ jedno${e.plan === "FREE" ? " lub wesprzyj Questly na Ko-fi" : ""}.` },
        { status: 403 }
      );
    }
    throw err;
  }

  return Response.json(task, { status: 201 });
}
