import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// DELETE /api/time-blocks/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;
  const { id } = await params;

  try {
    const timeBlock = await db.timeBlock.findUnique({
      where: { id },
    });

    if (!timeBlock || timeBlock.userId !== userId) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    await db.timeBlock.delete({
      where: { id },
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete time block:", error);
    return Response.json({ error: "Failed to delete time block" }, { status: 500 });
  }
}
