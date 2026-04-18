import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getLevel, getLevelTitle } from "@/lib/levels";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const shareToken = await db.shareToken.findUnique({
    where: { token },
    include: {
      user: {
        select: {
          name: true,
          stats: true,
          tasks: {
            where: { parentTaskId: null },
            orderBy: { updatedAt: "desc" },
            take: 5,
            select: {
              id: true,
              title: true,
              status: true,
              updatedAt: true,
              subtasks: {
                select: { status: true },
              },
            },
          },
        },
      },
    },
  });

  if (!shareToken) {
    return Response.json({ error: "Link nieaktywny lub wygasły." }, { status: 404 });
  }

  const { user } = shareToken;
  const totalXP = user.stats?.totalXP ?? 0;
  const level = getLevel(totalXP);

  return Response.json({
    name: user.name ?? "Anonimowy użytkownik",
    totalXP,
    level,
    levelTitle: getLevelTitle(level),
    streakDays: user.stats?.streakDays ?? 0,
    recentTasks: user.tasks.map((t: { id: string; title: string; status: string; updatedAt: Date; subtasks: { status: string }[] }) => ({
      id: t.id,
      title: t.title,
      status: t.status,
      updatedAt: t.updatedAt,
      totalSteps: t.subtasks.length,
      doneSteps: t.subtasks.filter((s: { status: string }) => s.status === "DONE").length,
    })),
  });
}
