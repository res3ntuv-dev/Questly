import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Priority } from "@/types/entities";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const userId = session.user.id as string;
    const { id } = await params;

    const queued = await db.queuedTask.findFirst({
      where: { id, userId },
    });

    if (!queued) return Response.json({ error: "Not found" }, { status: 404 });

    // Create actual task from queued
    const task = await db.task.create({
      data: {
        userId,
        title: queued.title,
        priority: queued.priority as Priority,
        status: "PENDING",
        dueDate: queued.scheduledFor,
      },
    });

    // Create steps if any stored
    if (queued.steps && Array.isArray(queued.steps)) {
      await db.task.createMany({
        data: (queued.steps as { title: string; estimatedMinutes?: number }[]).map((s, i: number) => ({
          userId,
          parentTaskId: task.id,
          title: s.title,
          estimatedMinutes: s.estimatedMinutes || null,
          status: "PENDING",
          order: i,
          xpValue: 10,
        })),
      });
    }

    // Delete from queue
    await db.queuedTask.delete({ where: { id } });

    return Response.json(task);
  } catch (error) {
    console.error("Queue activate API error:", error);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
