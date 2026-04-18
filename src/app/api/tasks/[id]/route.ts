import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { status } = await req.json();

  const task = await db.task.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!task) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await db.task.update({
    where: { id },
    data: { status },
  });

  if (status === "DONE") {
    await db.userStats.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        totalXP: task.xpValue,
        lastActiveDate: new Date(),
      },
      update: {
        totalXP: { increment: task.xpValue },
        lastActiveDate: new Date(),
      },
    });
  }

  return Response.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const task = await db.task.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!task) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  await db.task.delete({ where: { id } });

  return Response.json({ ok: true });
}
