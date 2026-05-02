import { db } from "@/lib/db";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendWeeklyDigest(
  email: string,
  name: string | null,
  data: {
    tasksCompleted: number;
    stepsCompleted: number;
    xpGained: number;
    streakDays: number;
    level: number;
    topTag: string | null;
    bestDay: string | null;
  }
) {
  if (!process.env.RESEND_API_KEY) {
    console.log(`[DEV] Weekly digest for ${email}`, data);
    return;
  }

  const firstName = escapeHtml(name?.split(" ")[0] ?? "Hej");
  const appUrl = process.env.NEXTAUTH_URL ?? "https://questly.app";

  const motivationMsg =
    data.tasksCompleted === 0
      ? "Nie martw się — nowy tydzień to nowa szansa. Zacznij od jednego małego kroku! 💪"
      : data.tasksCompleted >= 10
      ? "Niesamowity tydzień! Jesteś w absolutnej formie 🔥"
      : "Dobra robota! Każdy ukończony krok to zwycięstwo nad ADHD 🎯";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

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
      subject: `📊 Twój tygodniowy raport Questly — ${data.tasksCompleted} zadań ukończonych`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px;background:#FFFEF0">
          <div style="text-align:center;margin-bottom:24px">
            <div style="display:inline-block;width:64px;height:64px;background:#FFE500;border:3px solid #000;border-radius:12px;font-size:32px;line-height:64px;box-shadow:3px 3px 0 #000">
              Q
            </div>
          </div>

          <h2 style="font-weight:900;font-size:1.4rem;margin-bottom:4px">${firstName}, oto Twój tydzień!</h2>
          <p style="color:#555;margin-bottom:24px">${motivationMsg}</p>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px">
            <div style="background:#FFE500;border:3px solid #000;border-radius:12px;padding:16px;text-align:center;box-shadow:3px 3px 0 #000">
              <div style="font-size:2rem;font-weight:900">${data.tasksCompleted}</div>
              <div style="font-size:0.75rem;font-weight:700;color:#555">ZADAŃ</div>
            </div>
            <div style="background:#B8FF57;border:3px solid #000;border-radius:12px;padding:16px;text-align:center;box-shadow:3px 3px 0 #000">
              <div style="font-size:2rem;font-weight:900">${data.stepsCompleted}</div>
              <div style="font-size:0.75rem;font-weight:700;color:#555">KROKÓW</div>
            </div>
            <div style="background:#00D4FF;border:3px solid #000;border-radius:12px;padding:16px;text-align:center;box-shadow:3px 3px 0 #000">
              <div style="font-size:2rem;font-weight:900">+${data.xpGained}</div>
              <div style="font-size:0.75rem;font-weight:700;color:#555">XP</div>
            </div>
            <div style="background:#FF6B6B;border:3px solid #000;border-radius:12px;padding:16px;text-align:center;box-shadow:3px 3px 0 #000">
              <div style="font-size:2rem;font-weight:900">${data.streakDays}</div>
              <div style="font-size:0.75rem;font-weight:700;color:#333">PASSA DNI</div>
            </div>
          </div>

          ${data.topTag ? `<p style="margin-bottom:8px;font-size:0.9rem;color:#555">🏷️ Najczęstsza kategoria: <strong>#${escapeHtml(data.topTag)}</strong></p>` : ""}
          ${data.bestDay ? `<p style="margin-bottom:24px;font-size:0.9rem;color:#555">🌟 Najlepszy dzień: <strong>${data.bestDay}</strong></p>` : ""}

          <p style="margin-bottom:16px;font-size:0.9rem;color:#555">Jesteś na <strong>Poziomie ${data.level}</strong>. Tak trzymaj!</p>

          <a href="${appUrl}/app"
            style="display:inline-block;padding:14px 28px;background:#FFE500;color:#000;font-weight:900;border-radius:8px;border:3px solid #000;text-decoration:none;box-shadow:3px 3px 0 #000">
            Zaczynam nowy tydzień →
          </a>

          <p style="margin-top:32px;color:#aaa;font-size:0.8rem">
            Questly · <a href="${appUrl}/profile" style="color:#aaa">wypisz się z raportów</a>
          </p>
        </div>
      `,
    }),
      signal: controller.signal,
    });
  } catch {
    // Silently fail - email is not critical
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

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  weekAgo.setHours(0, 0, 0, 0);

  // Critical: Batch processing to prevent memory exhaustion with large user base
  const BATCH_SIZE = 100;
  let sent = 0;
  let skip = 0;

  while (true) {
    // Fetch users in batches - filter for users with non-empty email and email preferences
    const batch = await db.user.findMany({
      where: { email: { gt: "" }, emailOptOut: false, weeklyDigest: true },
      select: { id: true, email: true, name: true },
      take: BATCH_SIZE,
      skip,
    });

    if (batch.length === 0) break;

    // Process batch with rate limiting between emails
    for (const user of batch) {
      if (!user.email) continue;

      const [tasks, stats] = await Promise.all([
        db.task.findMany({
          where: { userId: user.id, updatedAt: { gte: weekAgo }, status: "DONE", parentTaskId: null },
          select: {
            id: true, tags: true, xpValue: true, updatedAt: true,
            _count: { select: { subtasks: { where: { status: "DONE" } } } },
          },
        }),
        db.userStats.findUnique({ where: { userId: user.id }, select: { streakDays: true, level: true } }),
      ]);

      const tasksCompleted = tasks.length;
      const stepsCompleted = tasks.reduce((sum, t) => sum + (t._count?.subtasks ?? 0), 0);
      const xpGained = tasks.reduce((sum, t) => sum + (t.xpValue ?? 0), 0);

      const tagCounts: Record<string, number> = {};
      for (const t of tasks) {
        for (const tag of t.tags) {
          tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
        }
      }
      const topTag = Object.keys(tagCounts).sort((a, b) => tagCounts[b] - tagCounts[a])[0] ?? null;

      const dayCounts: Record<string, number> = {};
      const dayNames = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
      for (const t of tasks) {
        const day = dayNames[new Date(t.updatedAt).getDay()];
        dayCounts[day] = (dayCounts[day] ?? 0) + 1;
      }
      const bestDay = Object.keys(dayCounts).sort((a, b) => dayCounts[b] - dayCounts[a])[0] ?? null;

      try {
        await sendWeeklyDigest(user.email, user.name, {
          tasksCompleted,
          stepsCompleted,
          xpGained,
          streakDays: stats?.streakDays ?? 0,
          level: stats?.level ?? 1,
          topTag,
          bestDay,
        });
        sent++;
      } catch (e) {
        console.error(`[weekly-digest] Failed for ${user.email}:`, e);
      }

      // Rate limiting: small delay between emails
      await new Promise((r) => setTimeout(r, 50));
    }

    skip += BATCH_SIZE;
  }

  return Response.json({ ok: true, sent, batches: Math.ceil(skip / BATCH_SIZE) });
}
