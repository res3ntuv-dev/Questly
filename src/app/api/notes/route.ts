import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

function todayUTC() {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);

  if (searchParams.get("list") === "1") {
    const notes = await db.dailyNote.findMany({
      where: { userId: session.user.id as string, content: { not: "" } },
      orderBy: { date: "desc" },
      take: 30,
      select: { id: true, date: true, content: true },
    });
    return Response.json(notes);
  }

  const dateParam = searchParams.get("date");
  const date = dateParam ? new Date(dateParam) : todayUTC();
  date.setUTCHours(0, 0, 0, 0);

  const note = await db.dailyNote.findUnique({
    where: { userId_date: { userId: session.user.id as string, date } },
  });

  return Response.json({ content: note?.content ?? "", date: date.toISOString() });
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { content, date: dateStr } = await req.json();
  if (typeof content !== "string") return Response.json({ error: "Invalid content" }, { status: 400 });
  if (content.length > 10000) return Response.json({ error: "Content too long" }, { status: 400 });

  const date = dateStr ? new Date(dateStr) : todayUTC();
  date.setUTCHours(0, 0, 0, 0);

  const note = await db.dailyNote.upsert({
    where: { userId_date: { userId: session.user.id as string, date } },
    create: { userId: session.user.id as string, date, content },
    update: { content },
  });

  return Response.json({ ok: true, id: note.id });
}
