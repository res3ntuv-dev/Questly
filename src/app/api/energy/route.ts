import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { level, note } = await req.json();
    
    if (!level || level < 1 || level > 5) return Response.json({ error: "Invalid level" }, { status: 400 });

    const entry = await db.energyLog.create({
      data: {
        userId: session.user.id as string,
        level,
        note: note?.slice(0, 200) || null,
      },
    });

    return Response.json(entry);
  } catch (error) {
    console.error("Energy API error:", error);
    return Response.json({ error: "Database error - migration needed" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const entries = await db.energyLog.findMany({
      where: {
        userId: session.user.id as string,
        createdAt: { gte: today },
      },
      orderBy: { createdAt: "desc" },
    });

    return Response.json(entries);
  } catch (error) {
    console.error("Energy API error:", error);
    return Response.json([], { status: 200 });
  }
}
