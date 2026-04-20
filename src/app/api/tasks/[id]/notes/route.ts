import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { taskNotesSchema, validateRequest } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const validation = await validateRequest(req, taskNotesSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { notes } = validation.data!;

  const task = await db.task.findFirst({ where: { id, userId: session.user.id } });
  if (!task) return Response.json({ error: "Not found" }, { status: 404 });

  const updated = await db.task.update({ where: { id }, data: { notes: notes ?? null } });
  return Response.json({ notes: updated.notes });
}
