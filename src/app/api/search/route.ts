import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id as string;
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";

  if (q.length < 2) return Response.json({ results: [] });

  const search = { contains: q, mode: "insensitive" as const };

  const [tasks, notes, projects] = await Promise.all([
    db.task.findMany({
      where: { userId, deletedAt: null, title: search },
      select: { id: true, title: true, status: true, priority: true },
      take: 8,
      orderBy: { updatedAt: "desc" },
    }),
    db.dailyNote.findMany({
      where: { userId, content: search },
      select: { id: true, date: true, content: true },
      take: 5,
      orderBy: { date: "desc" },
    }),
    db.project.findMany({
      where: { userId, name: search },
      select: { id: true, name: true, color: true },
      take: 5,
    }),
  ]);

  type TaskRow = { id: string; title: string; status: string; priority: string };
  type NoteRow = { id: string; date: Date; content: string };
  type ProjectRow = { id: string; name: string; color: string };

  const results = [
    ...(tasks as TaskRow[]).map((t) => ({
      type: "task" as const,
      id: t.id,
      title: t.title,
      subtitle: `${t.status} · ${t.priority}`,
      href: "/all-tasks",
    })),
    ...(notes as NoteRow[]).map((n) => ({
      type: "note" as const,
      id: n.id,
      title: `Notatka ${new Date(n.date).toLocaleDateString("pl-PL")}`,
      subtitle: n.content.slice(0, 80),
      href: `/notes?date=${new Date(n.date).toISOString().split("T")[0]}`,
    })),
    ...(projects as ProjectRow[]).map((p) => ({
      type: "project" as const,
      id: p.id,
      title: p.name,
      subtitle: "Projekt",
      href: "/projects",
      color: p.color,
    })),
  ];

  return Response.json({ results });
}
