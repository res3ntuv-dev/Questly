import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { avatarBase64 } = await req.json();
  if (!avatarBase64) return Response.json({ error: "Missing avatarBase64" }, { status: 400 });

  if (avatarBase64.length > 500_000) {
    return Response.json({ error: "Plik za duży (max ~375KB)" }, { status: 413 });
  }

  await db.user.update({
    where: { id: session.user.id },
    data: { avatarBase64 },
  });

  return Response.json({ ok: true });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  await db.user.update({
    where: { id: session.user.id },
    data: { avatarBase64: null },
  });

  return Response.json({ ok: true });
}
