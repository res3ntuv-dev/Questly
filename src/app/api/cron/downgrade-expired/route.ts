import { NextRequest } from "next/server";
import { db } from "@/lib/db";

// This endpoint should be called by a cron job (e.g., daily)
// Run with: curl -H "Authorization: Bearer CRON_SECRET" /api/cron/downgrade-expired

export async function GET(req: NextRequest) {
  const expectedToken = process.env.CRON_SECRET;
  if (!expectedToken) {
    return Response.json({ error: "CRON_SECRET is not configured" }, { status: 500 });
  }

  const authHeader = req.headers.get("Authorization");
  if (authHeader !== `Bearer ${expectedToken}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();

  // Find all expired SUPPORTER subscriptions
  const expired = await db.subscription.findMany({
    where: {
      plan: "SUPPORTER",
      status: "ACTIVE",
      expiresAt: { lt: now },
    },
    include: { user: { select: { id: true, email: true } } },
  });

  const results = [];

  for (const sub of expired) {
    try {
      await db.subscription.update({
        where: { id: sub.id },
        data: {
          plan: "FREE",
          status: "INACTIVE",
          kofiType: null,
          kofiTier: null,
          kofiEmail: null,  // Clear email to allow re-subscription from different address
          externalId: null, // Clear external reference
          expiresAt: null,  // Clear expiration date
          updatedAt: now,
        },
      });

      results.push({
        userId: sub.userId,
        email: sub.user.email,
        expiredAt: sub.expiresAt,
        action: "downgraded_to_free",
      });

      console.log(`[Cron] Downgraded user ${sub.userId} to FREE (expired ${sub.expiresAt})`);
    } catch (e) {
      console.error(`[Cron] Failed to downgrade user ${sub.userId}:`, e);
      results.push({
        userId: sub.userId,
        email: sub.user.email,
        expiredAt: sub.expiresAt,
        action: "error",
        error: String(e),
      });
    }
  }

  return Response.json({
    processed: results.length,
    downgraded: results.filter(r => r.action === "downgraded_to_free").length,
    errors: results.filter(r => r.action === "error").length,
    results,
  });
}
