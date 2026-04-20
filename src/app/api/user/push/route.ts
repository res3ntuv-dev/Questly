import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { pushSubscriptionSchema, pushUnsubscribeSchema, validateRequest } from "@/lib/validations";

export async function GET() {
  return Response.json({
    publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "",
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  const validation = await validateRequest(req, pushSubscriptionSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const sub = validation.data!;

  await db.pushSubscription.upsert({
    where: { endpoint: sub.endpoint },
    create: {
      userId,
      endpoint: sub.endpoint,
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
    },
    update: { userId, p256dh: sub.keys.p256dh, auth: sub.keys.auth },
  });

  return Response.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const validation = await validateRequest(req, pushUnsubscribeSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { endpoint } = validation.data!;
  if (endpoint) {
    await db.pushSubscription.deleteMany({ where: { endpoint, userId: session.user.id as string } });
  } else {
    await db.pushSubscription.deleteMany({ where: { userId: session.user.id as string } });
  }

  return Response.json({ ok: true });
}
