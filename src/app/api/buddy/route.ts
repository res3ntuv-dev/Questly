import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import webpush from "web-push";
import { buddyNudgeSchema, validateRequest } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails(
      `mailto:${process.env.VAPID_EMAIL ?? "noreply@questly.app"}`,
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
  }
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { ok: rlOk } = await rateLimit(`buddy:${session.user.id}`, 5, 60 * 60 * 1000);
  if (!rlOk) {
    return Response.json({ error: "Zbyt wiele nudge’ów. Odczekaj godzinę." }, { status: 429 });
  }

  const validation = await validateRequest(req, buddyNudgeSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { targetEmail, message } = validation.data!;

  const target = await db.user.findUnique({
    where: { email: targetEmail },
    include: { pushSubscriptions: true },
  });

  // Use generic message to prevent email enumeration
  if (!target || target.id === session.user.id || !target.pushSubscriptions.length) {
    return Response.json({ ok: true, sent: 0 });
  }

  const senderName = session.user.name ?? session.user.email ?? "Ktoś";
  const nudgeMessage = message?.slice(0, 100) || `${senderName} wysyła Ci motywację 💪`;

  let sent = 0;
  for (const sub of target.pushSubscriptions) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify({
          title: `💪 Nudge od ${senderName}`,
          body: nudgeMessage,
          url: "/app",
          icon: "/icons/icon-192.png",
        })
      );
      sent++;
    } catch {
      await db.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
    }
  }

  return Response.json({ ok: true, sent });
}
