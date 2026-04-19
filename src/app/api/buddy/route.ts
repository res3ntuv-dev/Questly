import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import webpush from "web-push";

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

  const { targetEmail, message } = await req.json();
  if (!targetEmail) return Response.json({ error: "Podaj email buddy'ego" }, { status: 400 });

  const target = await db.user.findUnique({
    where: { email: targetEmail },
    include: { pushSubscriptions: true },
  });

  if (!target) return Response.json({ error: "Nie znaleziono użytkownika" }, { status: 404 });
  if (target.id === session.user.id) return Response.json({ error: "Nie możesz nudge'ować siebie" }, { status: 400 });
  if (!target.pushSubscriptions.length) return Response.json({ error: "Ten użytkownik nie ma włączonych powiadomień" }, { status: 422 });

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
