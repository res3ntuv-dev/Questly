import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Priority, TaskStatus } from "@/types/entities";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;
  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const VALID_PRIORITIES = ["LOW", "NORMAL", "HIGH", "URGENT"];
  const rawPriority = searchParams.get("priority")?.toUpperCase() ?? "";
  const priority = VALID_PRIORITIES.includes(rawPriority) ? rawPriority : "";
  const search = searchParams.get("search")?.trim() ?? "";
  const dateFrom = searchParams.get("dateFrom");
  const dateTo = searchParams.get("dateTo");
  const sortParam = searchParams.get("sort") ?? "date_desc";
  const rawLimit = parseInt(searchParams.get("limit") ?? "20");
  const limit = rawLimit > 20 ? Math.min(rawLimit, 5000) : 20;

  const SORT_MAP: Record<string, object> = {
    date_desc: { updatedAt: "desc" },
    date_asc:  { updatedAt: "asc" },
    xp_desc:   { xpValue: "desc" },
    xp_asc:    { xpValue: "asc" },
  };
  const orderBy = SORT_MAP[sortParam] ?? { updatedAt: "desc" };

  const where = {
    userId,
    parentTaskId: null,
    status: "DONE" as TaskStatus,
    ...(priority ? { priority: priority as Priority } : {}),
    ...(search ? { title: { contains: search, mode: "insensitive" as const } } : {}),
    ...(dateFrom || dateTo ? {
      updatedAt: {
        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
        ...(dateTo ? { lte: new Date(dateTo + "T23:59:59.999Z") } : {}),
      },
    } : {}),
  };

  const [tasks, total] = await Promise.all([
    db.task.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        title: true,
        priority: true,
        xpValue: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { subtasks: true } },
      },
    }),
    db.task.count({ where }),
  ]);

  return Response.json({ tasks, total, page, pages: Math.ceil(total / limit) });
}
