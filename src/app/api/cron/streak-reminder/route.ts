import { db } from "@/lib/db";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendReminderEmail(email: string, name: string | null, streakDays: number) {
  if (!process.env.RESEND_API_KEY) {
    console.log(`[DEV] Streak reminder for ${email} (streak: ${streakDays})`);
    return;
  }

  const firstName = escapeHtml(name?.split(" ")[0] ?? "Hej");
  
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM ?? "Questly <noreply@questly.app>",
      to: email,
      subject: `🔥 ${streakDays}-dniowa passa czeka — nie przerywaj!`,
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#FFFEF0">
          <div style="text-align:center;margin-bottom:24px">
            <div style="display:inline-block;width:64px;height:64px;background:#FFE500;border:3px solid #000;border-radius:12px;font-size:32px;line-height:64px;box-shadow:3px 3px 0 #000">
              Q
            </div>
          </div>
          <h2 style="font-weight:900;margin-bottom:8px">${firstName}, Twoja passa jest zagrożona! 🔥</h2>
          <p style="color:#555;margin-bottom:24px">
            Masz <strong>${streakDays} dni</strong> z rzędu — ale dzisiaj jeszcze nic nie zrobiłeś/aś.
            Wpadnij na chwilę i zrób choćby jeden krok, żeby nie stracić passy.
          </p>
          <a href="${process.env.NEXTAUTH_URL ?? "https://questly.app"}/app"
            style="display:inline-block;padding:14px 28px;background:#FFE500;color:#000;font-weight:900;border-radius:8px;border:3px solid #000;text-decoration:none;box-shadow:3px 3px 0 #000">
            Ogarniam! →
          </a>
          <p style="margin-top:32px;color:#aaa;font-size:0.8rem">
            Questly · <a href="${process.env.NEXTAUTH_URL ?? "https://questly.app"}/profile" style="color:#aaa">wypisz się z przypomnień</a>
          </p>
        </div>
      `,
    }),
      signal: controller.signal,
    });
  } catch {
    // Silently fail - email is not critical for cron
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return Response.json({ error: "CRON_SECRET not configured" }, { status: 500 });
  }
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const usersAtRisk = await db.userStats.findMany({
    where: {
      streakDays: { gt: 0 },
      lastActiveDate: { lt: todayStart },
    },
    include: {
      user: { select: { email: true, name: true, emailOptOut: true, emailReminders: true } },
    },
  });

  let sent = 0;
  for (const stats of usersAtRisk) {
    if (!stats.user?.email || stats.user.emailOptOut || !stats.user.emailReminders) continue;
    await sendReminderEmail(stats.user.email, stats.user.name, stats.streakDays);
    sent++;
  }

  return Response.json({ ok: true, sent });
}
