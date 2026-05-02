import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { id: session.user.id as string },
    select: { emailOptOut: true },
  });

  return Response.json({ emailOptOut: user?.emailOptOut ?? false });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  let body: { emailOptOut: boolean };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (typeof body.emailOptOut !== "boolean") {
    return Response.json({ error: "emailOptOut must be boolean" }, { status: 400 });
  }

  await db.user.update({
    where: { id: session.user.id as string },
    data: { emailOptOut: body.emailOptOut },
  });

  return Response.json({ ok: true, emailOptOut: body.emailOptOut });
}
