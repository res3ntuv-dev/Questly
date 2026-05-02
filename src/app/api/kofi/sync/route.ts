import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { PlanService } from "@/lib/services/PlanService";
import { requireAdmin } from "@/lib/admin";

// Debug endpoint to check user's subscription status
// GET /api/kofi/sync?email=user@example.com
// Requires admin auth

export async function GET(req: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email")?.toLowerCase();

  if (!email) {
    return Response.json({ error: "Email required" }, { status: 400 });
  }

  const user = await db.user.findUnique({
    where: { email },
    include: {
      subscription: true,
      kofiPaymentLogs: { orderBy: { processedAt: "desc" }, take: 5 },
    },
  });

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const plan = await new PlanService().getUserPlan(user.id);

  return Response.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    computedPlan: plan,
    subscription: user.subscription,
    recentPayments: user.kofiPaymentLogs,
  });
}
