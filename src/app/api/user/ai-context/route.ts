import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { updateAIContextSchema, validateRequest } from "@/lib/validations";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  const validation = await validateRequest(req, updateAIContextSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { contextJSON: context } = validation.data!;

  const aiContext = await db.aIContext.upsert({
    where: { userId },
    create: { userId, contextJSON: context ?? "" },
    update: { contextJSON: context ?? "" },
  });

  return Response.json({ ok: true, contextJSON: aiContext.contextJSON });
}
