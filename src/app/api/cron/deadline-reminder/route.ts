import { db } from "@/lib/db";
import webpush from "web-push";

export async function GET(req: Request) {
  if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails(
      `mailto:${process.env.VAPID_EMAIL ?? "noreply@questly.app"}`,
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
  }
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "CRON_SECRET not configured" }, { status: 500 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);
  const tomorrowEnd = new Date();
  tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);
  tomorrowEnd.setHours(23, 59, 59, 999);

  const tasksWithDeadline = await db.task.findMany({
    where: {
      parentTaskId: null,
      status: { in: ["PENDING", "IN_PROGRESS"] },
      dueDate: { lte: tomorrowEnd },
      deletedAt: null,
    },
    include: {
      user: {
        select: {
          reminderHour: true,
          pushSubscriptions: true,
        },
      },
    },
  });

  const currentHour = new Date().getUTCHours();

  let sent = 0;
  for (const task of tasksWithDeadline) {
    if (!task.user.pushSubscriptions.length) continue;
    const preferredHour = task.user.reminderHour ?? 20;
    if (preferredHour !== currentHour) continue;
    const due = new Date(task.dueDate!);
    const isToday = due <= todayEnd;
    const title = isToday ? "⏰ Deadline dzisiaj!" : "⚠️ Deadline jutro!";
    const body = `"${task.title.slice(0, 60)}" — nie zapomnij!`;

    for (const sub of task.user.pushSubscriptions) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify({ title, body, url: "/app", icon: "/icons/icon-192.png" })
        );
        sent++;
      } catch {
        await db.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
      }
    }
  }

  return Response.json({ ok: true, sent });
}
