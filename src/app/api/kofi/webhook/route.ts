import { NextRequest } from "next/server";
import { timingSafeEqual } from "crypto";
import { db } from "@/lib/db";

// Payment event types from Ko-fi
// https://ko-fi.com/manage/webhooks
interface KofiPayload {
  verification_token?: string;
  type: "Donation" | "Subscription" | "Commission" | "Shop Order";
  email: string;
  is_subscription_payment?: boolean;
  is_first_subscription_payment?: boolean;
  tier_name?: string | null;
  message?: string | null;
  kofi_transaction_id: string;
  amount?: string;
  currency?: string;
  timestamp?: string;
  url?: string;
  shop_items?: Array<{
    direct_link_code: string;
    variation_name: string;
    quantity: number;
  }>;
}

export async function POST(req: NextRequest) {
  const secret = process.env.KOFI_WEBHOOK_SECRET;
  const timestamp = new Date().toISOString();

  if (!secret) {
    console.error(`[${timestamp}] KOFI_WEBHOOK_SECRET is not configured`);
    return Response.json({ error: "Webhook not configured" }, { status: 500 });
  }

  console.log(`[${timestamp}] Ko-fi webhook received`);

  let body: URLSearchParams;
  try {
    const text = await req.text();
    body = new URLSearchParams(text);
  } catch (e) {
    console.error(`[${timestamp}] Failed to parse body:`, e);
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  const dataParam = body.get("data");
  if (!dataParam) {
    console.error(`[${timestamp}] Missing data parameter`);
    return Response.json({ error: "Missing data" }, { status: 400 });
  }

  let payload: KofiPayload;

  try {
    payload = JSON.parse(dataParam);
  } catch (e) {
    console.error(`[${timestamp}] Invalid JSON in data:`, e);
    return Response.json({ error: "Invalid JSON in data" }, { status: 400 });
  }

  const tokenValid = !!payload.verification_token && (() => {
    try {
      const a = Buffer.from(payload.verification_token!);
      const b = Buffer.from(secret);
      return a.length === b.length && timingSafeEqual(a, b);
    } catch { return false; }
  })();
  if (!tokenValid) {
    console.error(`[${timestamp}] Invalid verification token`);
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  console.log(`[${timestamp}] Verified payload:`, {
    type: payload.type,
    email: payload.email,
    is_subscription_payment: payload.is_subscription_payment,
    tier_name: payload.tier_name,
    transaction_id: payload.kofi_transaction_id,
  });

  // Idempotency check: prevent duplicate processing
  const existingLog = await db.kofiPaymentLog.findUnique({
    where: { transactionId: payload.kofi_transaction_id },
  });

  if (existingLog) {
    console.log(`[${timestamp}] Duplicate transaction ignored: ${payload.kofi_transaction_id}`);
    return Response.json({
      ok: true,
      processed: { type: "duplicate_ignored", transactionId: payload.kofi_transaction_id },
    });
  }

  const email = payload.email?.toLowerCase();
  if (!email) {
    console.error(`[${timestamp}] No email in payload`);
    return Response.json({ error: "No email in payload" }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    console.log(`[${timestamp}] User not found for email: ${email}`);
    return Response.json({ ok: true, note: "User not found, ignoring" });
  }

  console.log(`[${timestamp}] Found user: ${user.id}`);

  // Determine payment type
  const isMembership =
    payload.type === "Subscription" ||
    payload.is_subscription_payment === true;

  const isFirstPayment = payload.is_first_subscription_payment === true;

  // Detect tier: "premium" for $5 tier, "basic" for $2 tier (default)
  const kofiTier = isMembership
    ? (payload.tier_name?.toLowerCase().includes("premium") ||
       payload.tier_name?.toLowerCase().includes("5") ||
       payload.tier_name?.toLowerCase().includes("unlimited")
        ? "premium"
        : "basic")
    : null;

  const now = new Date();
  let notes: string[] = [];

  // Determine tier change for logging (outside transaction - no race condition here)
  const existingCheck = await db.subscription.findUnique({
    where: { userId: user.id },
    select: { kofiTier: true },
  });

  if (isMembership && existingCheck?.kofiTier && existingCheck.kofiTier !== kofiTier) {
    notes.push(`Tier changed from ${existingCheck.kofiTier} to ${kofiTier}`);
    console.log(`[${timestamp}] Tier upgrade/downgrade detected: ${existingCheck.kofiTier} → ${kofiTier}`);
  }

  if (isMembership) {
    if (isFirstPayment) {
      notes.push("First subscription payment");
    } else {
      notes.push("Renewal payment");
    }
  } else {
    notes.push("One-time donation");
  }

  // Atomic transaction: read + calculate + write to prevent race conditions
  let result: { subscription: unknown; expiresAt: Date };
  try {
    result = await db.$transaction(async (tx) => {
      // Lock the subscription row for update (read inside transaction)
      const existing = await tx.subscription.findUnique({ where: { userId: user.id } });

      let expiresAt: Date;
      if (isMembership) {
        // For memberships, add 1 month to current expiry or now
        const base =
          existing?.plan === "SUPPORTER" &&
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (existing as any).expiresAt &&
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          new Date((existing as any).expiresAt) > now
            ? new Date((existing as any).expiresAt)
            : now;
        expiresAt = new Date(base);
        expiresAt.setMonth(expiresAt.getMonth() + 1);
      } else {
        // One-time donation - 30 days of benefits
        expiresAt = new Date(now);
        expiresAt.setDate(expiresAt.getDate() + 30);
      }

      // Upsert subscription
      const subscription = await tx.subscription.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          plan: "SUPPORTER",
          status: "ACTIVE",
          kofiEmail: email,
          kofiType: isMembership ? "membership" : "one_time",
          kofiTier,
          externalId: payload.kofi_transaction_id,
          expiresAt,
          createdAt: now,
          updatedAt: now,
        },
        update: {
          plan: "SUPPORTER",
          status: "ACTIVE",
          kofiEmail: email,
          kofiType: isMembership ? "membership" : "one_time",
          kofiTier,
          externalId: payload.kofi_transaction_id,
          expiresAt,
          updatedAt: now,
        },
      });

      // Record payment event for history/audit
      await tx.kofiPaymentLog.create({
        data: {
          userId: user.id,
          transactionId: payload.kofi_transaction_id,
          type: isMembership ? (isFirstPayment ? "SUBSCRIPTION_START" : "SUBSCRIPTION_RENEWAL") : "ONE_TIME",
          tierName: payload.tier_name ?? null,
          kofiTier,
          amount: payload.amount ?? null,
          currency: payload.currency ?? null,
          message: payload.message ?? null,
          notes: notes.join(" | ") || null,
          processedAt: now,
        },
      });

      return { subscription, expiresAt };
    }, { isolationLevel: "Serializable" });
  } catch (e) {
    // Handle duplicate transaction that passed idempotency check (race condition)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((e as any).code === "P2002") {
      console.log(`[${timestamp}] Duplicate transaction detected in transaction: ${payload.kofi_transaction_id}`);
      return Response.json({
        ok: true,
        processed: { type: "duplicate_ignored", transactionId: payload.kofi_transaction_id },
      });
    }
    throw e;
  }

  console.log(`[${timestamp}] Successfully processed ${payload.type} for user ${user.id}`, {
    kofiTier,
    expiresAt: result.expiresAt.toISOString(),
    notes,
  });

  return Response.json({ 
    ok: true, 
    processed: {
      type: isMembership ? (isFirstPayment ? "subscription_start" : "subscription_renewal") : "one_time",
      tier: kofiTier,
      expiresAt: result.expiresAt.toISOString(),
      notes,
    }
  });
}
