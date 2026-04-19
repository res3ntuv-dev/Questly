import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tasks = await db.task.findMany({
      where: {
        userId: session.user.id as string,
        createdAt: { gte: new Date(today.getTime() - 24 * 60 * 60 * 1000) },
      },
      select: {
        id: true,
        title: true,
        status: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return Response.json(tasks);
  } catch (error) {
    console.error("Today-summary API error:", error);
    return Response.json([], { status: 200 });
  }
}
