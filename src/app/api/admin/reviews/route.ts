import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

function isAdmin(email: string | null | undefined) {
  return email === process.env.ADMIN_EMAIL;
}

export async function GET() {
  const session = await auth();
  if (!isAdmin(session?.user?.email)) return Response.json({ error: "Forbidden" }, { status: 403 });

  const reviews = await db.review.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { email: true } } },
  });
  return Response.json(reviews);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!isAdmin(session?.user?.email)) return Response.json({ error: "Forbidden" }, { status: 403 });

  const { id, approved } = await req.json();
  if (!id) return Response.json({ error: "Brak id" }, { status: 400 });

  const review = await db.review.update({ where: { id }, data: { approved } });
  return Response.json(review);
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!isAdmin(session?.user?.email)) return Response.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await req.json();
  await db.review.delete({ where: { id } });
  return Response.json({ ok: true });
}
