import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { notes } = await req.json();

  if (notes !== null && notes !== undefined && typeof notes === "string" && notes.length > 5000) {
    return Response.json({ error: "Notatka jest za długa (max 5000 znaków)." }, { status: 400 });
  }

  const task = await db.task.findFirst({ where: { id, userId: session.user.id } });
  if (!task) return Response.json({ error: "Not found" }, { status: 404 });

  const updated = await db.task.update({ where: { id }, data: { notes: notes ?? null } });
  return Response.json({ notes: updated.notes });
}
