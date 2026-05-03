import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const createTimeBlockSchema = z.object({
  title: z.string().min(1).max(200),
  startTime: z.string(), // ISO date string
  endTime: z.string(),   // ISO date string
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // YYYY-MM-DD
  color: z.string().optional(),
  taskId: z.string().optional(),
});

// GET /api/time-blocks?date=YYYY-MM-DD
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;
  const date = new URL(req.url).searchParams.get("date");

  const where: { userId: string; date?: string } = { userId };
  if (date) {
    where.date = date;
  }

  const timeBlocks = await db.timeBlock.findMany({
    where,
    orderBy: { startTime: "asc" },
    include: { task: { select: { id: true, title: true, status: true } } },
  });

  return Response.json(timeBlocks);
}

// POST /api/time-blocks
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  try {
    const body = await req.json();
    const data = createTimeBlockSchema.parse(body);

    const timeBlock = await db.timeBlock.create({
      data: {
        userId,
        title: data.title,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        date: data.date,
        color: data.color || "#FFE500",
        taskId: data.taskId,
      },
    });

    return Response.json(timeBlock, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Invalid data", details: error.issues }, { status: 400 });
    }
    console.error("Failed to create time block:", error);
    return Response.json({ error: "Failed to create time block" }, { status: 500 });
  }
}
