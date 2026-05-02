import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const item = await db.inboxItem.findFirst({
    where: { id, userId: session.user.id as string },
  });
  if (!item) return Response.json({ error: "Not found" }, { status: 404 });

  const updated = await db.inboxItem.update({
    where: { id },
    data: { processed: true },
  });

  return Response.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const item = await db.inboxItem.findFirst({
    where: { id, userId: session.user.id as string },
  });
  if (!item) return Response.json({ error: "Not found" }, { status: 404 });

  await db.inboxItem.delete({ where: { id } });

  return Response.json({ ok: true });
}
