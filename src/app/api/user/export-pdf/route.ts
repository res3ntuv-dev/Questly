import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const PRIORITY_LABEL: Record<string, string> = {
  URGENT: "🚨 Pilne",
  HIGH: "↑ Wysoki",
  NORMAL: "Normalny",
  LOW: "↓ Niski",
};

const PRIORITY_COLOR: Record<string, string> = {
  URGENT: "#FF6B6B",
  HIGH: "#FFB347",
  NORMAL: "#00D4FF",
  LOW: "#ccc",
};

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 });
  }

  const userId = session.user.id as string;

  const [tasks, stats, user] = await Promise.all([
    db.task.findMany({
      where: { userId, parentTaskId: null, status: "DONE" },
      include: { subtasks: { orderBy: { order: "asc" }, select: { title: true, status: true } } },
      orderBy: { updatedAt: "desc" },
      take: 200,
    }),
    db.userStats.findUnique({ where: { userId } }),
    db.user.findUnique({ where: { id: userId }, select: { name: true, email: true } }),
  ]);

  const now = new Date().toLocaleDateString("pl-PL", { year: "numeric", month: "long", day: "numeric" });
  const totalXP = tasks.reduce((s: number, t: typeof tasks[number]) => s + (t.xpValue ?? 0), 0);

  const taskRows = tasks.map((t: typeof tasks[number]) => {
    const completedSteps = t.subtasks.filter((s: typeof t.subtasks[number]) => s.status === "DONE").length;
    const date = new Date(t.updatedAt).toLocaleDateString("pl-PL");
    const pColor = PRIORITY_COLOR[t.priority] ?? "#ccc";
    const pLabel = PRIORITY_LABEL[t.priority] ?? t.priority;
    return `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #eee;font-weight:700">${escapeHtml(t.title)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #eee;text-align:center">
          <span style="background:${pColor};padding:2px 8px;border-radius:4px;font-size:0.75rem;font-weight:800;border:1.5px solid #000">${pLabel}</span>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #eee;text-align:center;font-weight:700">${completedSteps}/${t.subtasks.length}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #eee;text-align:center;color:#555">${date}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #eee;text-align:center;font-weight:800;color:#555">+${t.xpValue} XP</td>
      </tr>`;
  }).join("");

  const html = `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <title>Questly — Historia zadań</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #000; padding: 40px; }
    .header { display: flex; align-items: center; gap: 16px; margin-bottom: 32px; border-bottom: 3px solid #000; padding-bottom: 20px; }
    .logo { width: 56px; height: 56px; background: #FFE500; border: 3px solid #000; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 900; flex-shrink: 0; }
    .header-text h1 { font-size: 1.6rem; font-weight: 900; }
    .header-text p { color: #555; font-size: 0.9rem; margin-top: 2px; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 32px; }
    .stat { background: #f9f8e8; border: 2px solid #000; border-radius: 10px; padding: 14px; text-align: center; box-shadow: 3px 3px 0 #000; }
    .stat-value { font-size: 1.8rem; font-weight: 900; line-height: 1; }
    .stat-label { font-size: 0.7rem; font-weight: 700; color: #555; margin-top: 4px; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; }
    thead tr { background: #FFE500; }
    thead th { padding: 10px 12px; text-align: left; font-weight: 900; font-size: 0.8rem; text-transform: uppercase; border-bottom: 3px solid #000; }
    tbody tr:hover { background: #fffbe6; }
    .footer { margin-top: 32px; text-align: center; color: #aaa; font-size: 0.8rem; border-top: 1px solid #eee; padding-top: 16px; }
    @media print {
      body { padding: 20px; }
      .no-print { display: none; }
      @page { margin: 1.5cm; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="background:#FFE500;border:3px solid #000;border-radius:10px;padding:12px 20px;margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;box-shadow:3px 3px 0 #000">
    <strong>📄 Naciśnij Ctrl+P (lub Cmd+P) żeby zapisać jako PDF</strong>
    <button onclick="window.print()" style="background:#000;color:#fff;border:none;padding:8px 20px;border-radius:8px;font-weight:900;cursor:pointer;font-size:0.9rem">Drukuj / Zapisz PDF</button>
  </div>

  <div class="header">
    <div class="logo">Q</div>
    <div class="header-text">
      <h1>Historia zadań — Questly</h1>
      <p>${escapeHtml(user?.name ?? user?.email ?? "Użytkownik")} · Wygenerowano: ${now}</p>
    </div>
  </div>

  <div class="stats">
    <div class="stat"><div class="stat-value">${tasks.length}</div><div class="stat-label">Zadań ukończonych</div></div>
    <div class="stat"><div class="stat-value">${tasks.reduce((s: number, t: typeof tasks[number]) => s + t.subtasks.filter((st: typeof t.subtasks[number]) => st.status === "DONE").length, 0)}</div><div class="stat-label">Kroków zrobionych</div></div>
    <div class="stat"><div class="stat-value">+${totalXP}</div><div class="stat-label">XP zdobyte</div></div>
    <div class="stat"><div class="stat-value">${stats?.level ?? 1}</div><div class="stat-label">Poziom</div></div>
  </div>

  ${tasks.length === 0 ? `<p style="text-align:center;color:#555;padding:40px">Brak ukończonych zadań.</p>` : `
  <table>
    <thead>
      <tr>
        <th>Zadanie</th>
        <th style="text-align:center">Priorytet</th>
        <th style="text-align:center">Kroki</th>
        <th style="text-align:center">Data</th>
        <th style="text-align:center">XP</th>
      </tr>
    </thead>
    <tbody>${taskRows}</tbody>
  </table>`}

  <div class="footer">Questly · questly.app · Streak: ${stats?.streakDays ?? 0} dni · Łącznie XP: ${stats?.totalXP ?? 0}</div>
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
