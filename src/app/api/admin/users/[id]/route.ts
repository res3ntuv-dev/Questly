import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { z } from "zod";

const idSchema = z.string().cuid();

const VALID_PLANS = ["FREE", "PRO", "FAMILY", "SUPPORTER"] as const;
const VALID_STATUSES = ["ACTIVE", "INACTIVE", "CANCELLED"] as const;

// DELETE - Delete user and all related data
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (!idSchema.safeParse(id).success) return Response.json({ error: "Invalid id" }, { status: 400 });

  try {
    await db.user.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Delete user error:", error);
    return Response.json({ error: "Failed to delete user" }, { status: 500 });
  }
}

// PATCH - Update user subscription
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (!idSchema.safeParse(id).success) return Response.json({ error: "Invalid id" }, { status: 400 });
  const body = await req.json();
  const { plan, status } = body;

  if (plan !== undefined && !VALID_PLANS.includes(plan)) {
    return Response.json({ error: "Invalid plan value" }, { status: 400 });
  }
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return Response.json({ error: "Invalid status value" }, { status: 400 });
  }

  try {
    const subscription = await db.subscription.upsert({
      where: { userId: id },
      update: {
        ...(plan !== undefined ? { plan } : {}),
        ...(status !== undefined ? { status } : {}),
      },
      create: {
        userId: id,
        plan: plan ?? "FREE",
        status: status ?? "ACTIVE",
      },
    });

    return Response.json(subscription);
  } catch (error) {
    console.error("Update subscription error:", error);
    return Response.json({ error: "Failed to update subscription" }, { status: 500 });
  }
}
