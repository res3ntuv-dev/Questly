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
  const VALID_RECURRING = ["daily", "weekly", "workdays"];

  const validTasks = tasks.filter((t) => !!t?.title?.trim());

  const creates = validTasks.map((t) => {
    const status = (VALID_STATUSES.includes(t.status ?? "") ? t.status! : "PENDING") as TaskStatus;
    const priority = (VALID_PRIORITIES.includes(t.priority ?? "") ? t.priority! : "NORMAL") as Priority;
    return db.task.create({
      data: {
        userId,
        title: t.title.trim().slice(0, 255),
        status,
        priority,
        dueDate: t.dueDate ? new Date(t.dueDate) : null,
        tags: Array.isArray(t.tags) ? t.tags.slice(0, 5).map((tag) => String(tag).slice(0, 50)) : [],
        notes: typeof t.notes === "string" ? t.notes.slice(0, 5000) : null,
        recurringRule: typeof t.recurringRule === "string" && VALID_RECURRING.includes(t.recurringRule) ? t.recurringRule : null,
        subtasks: t.subtasks?.length
          ? {
              create: t.subtasks.slice(0, 50).map((s, i) => ({
                userId,
                title: (s.title?.trim() ?? "Krok").slice(0, 200),
                estimatedMinutes: typeof s.estimatedMinutes === "number" ? Math.min(Math.max(s.estimatedMinutes, 1), 480) : null,
                status: (VALID_STATUSES.includes(s.status ?? "") ? s.status! : "PENDING") as TaskStatus,
                order: s.order ?? i,
              })),
            }
          : undefined,
      },
    });
  });

  await db.$transaction(creates);

  return Response.json({ ok: true, imported: validTasks.length });
}
