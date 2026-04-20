import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkinSchema, validateRequest } from "@/lib/validations";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkin = await db.dailyCheckin.findUnique({
      where: { userId_date: { userId: session.user.id as string, date: today } },
    });

    return Response.json({ checkin, done: !!checkin });
  } catch (err) {
    console.error("[GET /api/user/checkin] Error:", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id as string;

    const validation = await validateRequest(req, checkinSchema);
    if (validation.error) {
      return Response.json({ error: validation.error.message }, { status: validation.error.status });
    }

    const { mood, notes, plannedTasks } = validation.data!;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkin = await db.dailyCheckin.upsert({
      where: { userId_date: { userId, date: today } },
      create: { userId, date: today, mood: mood ?? undefined, notes: notes ?? undefined, plannedTasks: plannedTasks ?? [] },
      update: { mood: mood ?? undefined, notes: notes ?? undefined, plannedTasks: plannedTasks ?? [] },
    });

    return Response.json(checkin);
  } catch (err) {
    console.error("[POST /api/user/checkin] Error:", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
