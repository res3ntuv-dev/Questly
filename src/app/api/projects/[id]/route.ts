import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await db.project.findFirst({
    where: { id, userId: session.user.id as string },
  });
  if (!project) return Response.json({ error: "Not found" }, { status: 404 });

  // Unlink tasks from project instead of deleting them
  await db.task.updateMany({
    where: { projectId: id },
    data: { projectId: null },
  });

  await db.project.delete({ where: { id } });

  return Response.json({ ok: true });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await db.project.findFirst({
    where: { id, userId: session.user.id as string },
  });
  if (!project) return Response.json({ error: "Not found" }, { status: 404 });

  let body: { name?: string; color?: string };
  try { body = await req.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }

  const updated = await db.project.update({
    where: { id },
    data: {
      ...(body.name ? { name: body.name.trim().slice(0, 80) } : {}),
      ...(body.color ? { color: body.color } : {}),
    },
    select: { id: true, name: true, color: true },
  });

  return Response.json(updated);
}
