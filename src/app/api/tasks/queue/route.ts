import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const queue = await db.queuedTask.findMany({
      where: { userId: session.user.id as string },
      orderBy: [{ scheduledFor: "asc" }, { createdAt: "desc" }],
    });

    return Response.json(queue);
  } catch (error) {
    console.error("Queue API error:", error);
    return Response.json([], { status: 200 });
  }
}
