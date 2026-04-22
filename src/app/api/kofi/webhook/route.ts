import { NextRequest } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const secret = process.env.KOFI_WEBHOOK_SECRET;

  let body: URLSearchParams;
  try {
    const text = await req.text();
    body = new URLSearchParams(text);
  } catch {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  const dataParam = body.get("data");
  if (!dataParam) {
    return Response.json({ error: "Missing data" }, { status: 400 });
  }

  let payload: {
    verification_token?: string;
    type?: string;
    email?: string;
    is_subscription_payment?: boolean;
    is_first_subscription_payment?: boolean;
    tier_name?: string | null;
    message?: string | null;
    kofi_transaction_id?: string;
  };

  try {
    payload = JSON.parse(dataParam);
  } catch {
    return Response.json({ error: "Invalid JSON in data" }, { status: 400 });
  }

  if (secret && payload.verification_token !== secret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const email = payload.email?.toLowerCase();
  if (!email) {
    return Response.json({ error: "No email in payload" }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    return Response.json({ ok: true, note: "User not found, ignoring" });
  }

  const isMembership =
    payload.type === "Subscription" ||
    payload.is_subscription_payment === true;

  // Detect tier: "premium" for $5 tier, "basic" for $2 tier (default)
  const kofiTier = isMembership
    ? (payload.tier_name?.toLowerCase().includes("premium") ||
       payload.tier_name?.toLowerCase().includes("5") ||
       payload.tier_name?.toLowerCase().includes("unlimited")
        ? "premium"
        : "basic")
    : null;

  const now = new Date();
  let expiresAt: Date;

  if (isMembership) {
    const existing = await db.subscription.findUnique({ where: { userId: user.id } });
    const base =
      existing?.plan === "SUPPORTER" &&
      existing.expiresAt &&
      existing.expiresAt > now
        ? existing.expiresAt
        : now;
    expiresAt = new Date(base);
    expiresAt.setMonth(expiresAt.getMonth() + 1);
  } else {
    expiresAt = new Date(now);
    expiresAt.setMonth(expiresAt.getMonth() + 1);
  }

  await db.subscription.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      plan: "SUPPORTER",
      status: "ACTIVE",
      kofiEmail: email,
      kofiType: isMembership ? "membership" : "one_time",
      kofiTier,
      externalId: payload.kofi_transaction_id ?? null,
      expiresAt,
    },
    update: {
      plan: "SUPPORTER",
      status: "ACTIVE",
      kofiEmail: email,
      kofiType: isMembership ? "membership" : "one_time",
      kofiTier,
      externalId: payload.kofi_transaction_id ?? null,
      expiresAt,
    },
  });

  return Response.json({ ok: true });
}
