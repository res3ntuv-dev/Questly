import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderedIds } = await req.json();
  if (!Array.isArray(orderedIds)) {
    return Response.json({ error: "orderedIds must be an array" }, { status: 400 });
  }

  await Promise.all(
    orderedIds.map((id: string, index: number) =>
      db.task.updateMany({
        where: { id, userId: session.user!.id as string },
        data: { order: index },
      })
    )
  );

  return Response.json({ ok: true });
}
