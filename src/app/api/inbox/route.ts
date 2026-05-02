import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { validateRequest } from "@/lib/validations";

const createInboxSchema = z.object({
  content: z.string().min(1, "Treść jest wymagana").max(1000, "Za długo"),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const items = await db.inboxItem.findMany({
    where: { userId: session.user.id as string, processed: false },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(items);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const validation = await validateRequest(req, createInboxSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const item = await db.inboxItem.create({
    data: { userId: session.user.id as string, content: validation.data!.content },
  });

  return Response.json(item, { status: 201 });
}
