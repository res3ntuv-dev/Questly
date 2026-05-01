import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { id: session.user.id as string },
    select: { reminderHour: true },
  });

  return Response.json({ reminderHour: user?.reminderHour ?? 20 });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { reminderHour } = await req.json();
  const hour = Number(reminderHour);
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    return Response.json({ error: "Invalid hour" }, { status: 400 });
  }

  await db.user.update({
    where: { id: session.user.id as string },
    data: { reminderHour: hour },
  });

  return Response.json({ ok: true, reminderHour: hour });
}
