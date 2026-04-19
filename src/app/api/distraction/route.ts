import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { type, note, duration } = await req.json();

    const entry = await db.distractionLog.create({
      data: {
        userId: session.user.id as string,
        type: type || "other",
        note: note?.slice(0, 200) || null,
        duration: duration || null,
      },
    });

    return Response.json(entry);
  } catch (error) {
    console.error("Distraction API error:", error);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const entries = await db.distractionLog.findMany({
      where: {
        userId: session.user.id as string,
        createdAt: { gte: today },
      },
      orderBy: { createdAt: "desc" },
    });

    // Get stats
    const stats = await db.distractionLog.groupBy({
      by: ["type"],
      where: {
        userId: session.user.id as string,
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
      _count: true,
    });

    return Response.json({ entries, stats });
  } catch (error) {
    console.error("Distraction API error:", error);
    return Response.json({ entries: [], stats: [] }, { status: 200 });
  }
}
