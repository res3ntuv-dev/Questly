import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();

    const rawCarriedOver = body?.carriedOver;
    const carriedOverIds = Array.isArray(rawCarriedOver)
      ? rawCarriedOver
          .filter((id): id is string => typeof id === "string")
          .slice(0, 200)
          .map((id) => id.slice(0, 30))
      : [];

    const wins = typeof body?.wins === "string" ? body.wins.slice(0, 500) : null;

    // Save shutdown record
    await db.shutdownLog.create({
      data: {
        userId: session.user.id as string,
        carriedOverIds,
        wins,
      },
    });

    // Move carried-over tasks to tomorrow
    if (carriedOverIds.length > 0) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9, 0, 0, 0);
      await db.task.updateMany({
        where: { id: { in: carriedOverIds }, userId: session.user.id as string },
        data: { dueDate: tomorrow },
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("Shutdown API error:", error);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
