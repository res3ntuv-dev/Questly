import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  const [tasks, projects, stats, checkins] = await Promise.all([
    db.task.findMany({
      where: { userId },
      include: { subtasks: { orderBy: { order: "asc" } } },
      orderBy: { createdAt: "desc" },
    }),
    db.project.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    db.userStats.findUnique({ where: { userId } }),
    db.dailyCheckin.findMany({ where: { userId }, orderBy: { date: "desc" }, take: 30 }),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    version: 1,
    tasks,
    projects,
    stats,
    checkins,
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="questly-export-${new Date().toISOString().split("T")[0]}.json"`,
    },
  });
}
