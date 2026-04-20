import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminReviewPatchSchema, adminReviewDeleteSchema, validateRequest } from "@/lib/validations";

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

  const validation = await validateRequest(req, adminReviewPatchSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { id, approved } = validation.data!;

  const review = await db.review.update({ where: { id }, data: { approved } });
  return Response.json(review);
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!isAdmin(session?.user?.email)) return Response.json({ error: "Forbidden" }, { status: 403 });

  const validation = await validateRequest(req, adminReviewDeleteSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { id } = validation.data!;
  await db.review.delete({ where: { id } });
  return Response.json({ ok: true });
}
