import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const VALID_PLANS = ["FREE", "SUPPORTER"] as const;
const VALID_STATUSES = ["ACTIVE", "INACTIVE", "CANCELLED"] as const;

function isAdmin(email: string | null | undefined) {
  const adminEmail = process.env.ADMIN_EMAIL;
  return !!adminEmail && email === adminEmail;
}

// DELETE - Delete user and all related data
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!isAdmin(session?.user?.email)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  // Prevent self-deletion
  if (session?.user?.id === id) {
    return Response.json({ error: "Cannot delete yourself" }, { status: 400 });
  }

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
  const session = await auth();
  if (!isAdmin(session?.user?.email)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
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
        plan: plan || undefined,
        status: status || undefined,
      },
      create: {
        userId: id,
        plan: plan || "FREE",
        status: status || "ACTIVE",
      },
    });

    return Response.json(subscription);
  } catch (error) {
    console.error("Update subscription error:", error);
    return Response.json({ error: "Failed to update subscription" }, { status: 500 });
  }
}
