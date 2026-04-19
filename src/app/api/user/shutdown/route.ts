import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { carriedOver, wins } = await req.json();

    // Save shutdown record
    await db.shutdownLog.create({
      data: {
        userId: session.user.id as string,
        carriedOverIds: carriedOver || [],
        wins: wins?.slice(0, 500) || null,
      },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Shutdown API error:", error);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
