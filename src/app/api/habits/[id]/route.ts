import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { name, emoji, color } = body;

  if (!name?.trim()) return Response.json({ error: "Name required" }, { status: 400 });

  await db.habit.updateMany({
    where: { id, userId: session.user.id as string },
    data: {
      name: name.trim(),
      ...(emoji ? { emoji } : {}),
      ...(color ? { color } : {}),
    },
  });

  return Response.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await db.habit.updateMany({
    where: { id, userId: session.user.id as string },
    data: { archived: true },
  });

  return Response.json({ ok: true });
}
