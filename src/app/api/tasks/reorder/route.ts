import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { taskReorderSchema, validateRequest } from "@/lib/validations";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const validation = await validateRequest(req, taskReorderSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { orderedIds } = validation.data!;

  // Critical: Atomic reorder in transaction to prevent race conditions
  await db.$transaction(async (tx) => {
    for (let i = 0; i < orderedIds.length; i++) {
      await tx.task.updateMany({
        where: { id: orderedIds[i], userId: session.user!.id as string },
        data: { order: i },
      });
    }
  }, { maxWait: 5000, timeout: 10000 });

  return Response.json({ ok: true });
}
