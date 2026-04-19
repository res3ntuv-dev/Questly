import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;
  const { context } = await req.json();

  if (typeof context === "string" && context.length > 2000) {
    return Response.json({ error: "Kontekst jest za długi (max 2000 znaków)." }, { status: 400 });
  }

  const aiContext = await db.aIContext.upsert({
    where: { userId },
    create: { userId, contextJSON: context ?? "" },
    update: { contextJSON: context ?? "" },
  });

  return Response.json({ ok: true, contextJSON: aiContext.contextJSON });
}
