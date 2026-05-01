import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { adminReviewPatchSchema, adminReviewDeleteSchema, validateRequest } from "@/lib/validations";

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const reviews = await db.review.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { email: true } } },
  });
  return Response.json(reviews);
}

export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const validation = await validateRequest(req, adminReviewPatchSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { id, approved } = validation.data!;

  const review = await db.review.update({ where: { id }, data: { approved } });
  return Response.json(review);
}

export async function DELETE(req: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const validation = await validateRequest(req, adminReviewDeleteSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { id } = validation.data!;
  await db.review.delete({ where: { id } });
  return Response.json({ ok: true });
}
