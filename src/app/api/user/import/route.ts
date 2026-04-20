import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Priority, TaskStatus } from "@/types/entities";

type ImportStep = { title: string; estimatedMinutes?: number | null; status?: string; order?: number };
type ImportTask = { title: string; status?: string; priority?: string; dueDate?: string | null; tags?: string[]; notes?: string | null; recurringRule?: string | null; subtasks?: ImportStep[] };

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  let body: { tasks?: ImportTask[] };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Nieprawidłowy format JSON." }, { status: 400 });
  }

  const tasks = body?.tasks;
  if (!Array.isArray(tasks)) {
    return Response.json({ error: "Brak tablicy tasks w pliku." }, { status: 400 });
  }

  if (tasks.length > 100) {
    return Response.json({ error: "Można importować maksymalnie 100 zadań na raz." }, { status: 400 });
  }

  const VALID_STATUSES = ["PENDING", "IN_PROGRESS", "DONE", "SKIPPED"];
  const VALID_PRIORITIES = ["LOW", "NORMAL", "HIGH", "URGENT"];

  let imported = 0;
  for (const t of tasks) {
    if (!t?.title?.trim()) continue;

    const status = (VALID_STATUSES.includes(t.status ?? "") ? t.status! : "PENDING") as TaskStatus;
    const priority = (VALID_PRIORITIES.includes(t.priority ?? "") ? t.priority! : "NORMAL") as Priority;

    await db.task.create({
      data: {
        userId,
        title: t.title.trim().slice(0, 255),
        status,
        priority,
        dueDate: t.dueDate ? new Date(t.dueDate) : null,
        tags: Array.isArray(t.tags) ? t.tags.slice(0, 5) : [],
        notes: t.notes ?? null,
        recurringRule: t.recurringRule ?? null,
        subtasks: t.subtasks?.length
          ? {
              create: t.subtasks.map((s, i) => ({
                userId,
                title: s.title?.trim() ?? "Krok",
                estimatedMinutes: s.estimatedMinutes ?? null,
                status: (VALID_STATUSES.includes(s.status ?? "") ? s.status! : "PENDING") as TaskStatus,
                order: s.order ?? i,
              })),
            }
          : undefined,
      },
    });
    imported++;
  }

  return Response.json({ ok: true, imported });
}
