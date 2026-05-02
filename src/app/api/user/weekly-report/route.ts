import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService } from "@/lib/services/PlanService";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id as string;

  // Check AI usage limits
  const planService = new PlanService();
  const reservation = await planService.reserveAIUsage(userId, "weekly-report");
  if (!reservation.allowed) {
    return Response.json(
      { error: "ai_limit", message: `Osiągnąłeś dzienny limit ${reservation.limit} użyć AI. Odświeży się jutro.` },
      { status: 429 }
    );
  }

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const [tasks, stats, checkins, habitLogs] = await Promise.all([
    db.task.findMany({
      where: { userId, parentTaskId: null, status: "DONE", updatedAt: { gte: weekAgo } },
      select: { title: true, xpValue: true, tags: true, priority: true, updatedAt: true,
        _count: { select: { subtasks: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    db.userStats.findUnique({ where: { userId } }),
    db.dailyCheckin.findMany({
      where: { userId, date: { gte: weekAgo } },
      select: { mood: true, date: true },
    }),
    db.habitLog.findMany({
      where: { habit: { userId }, date: { gte: weekAgo } },
      select: { date: true, habitId: true, habit: { select: { name: true, emoji: true } } },
    }),
  ]);

  const totalXPThisWeek = tasks.reduce((s: number, t: { xpValue: number }) => s + t.xpValue, 0);
  const totalStepsThisWeek = tasks.reduce((s: number, t: { _count: { subtasks: number } }) => s + t._count.subtasks, 0);
  const avgMood = checkins.length
    ? (checkins.reduce((s: number, c: { mood: number }) => s + c.mood, 0) / checkins.length).toFixed(1)
    : null;

  const tagCounts: Record<string, number> = {};
  for (const t of tasks) {
    for (const tag of t.tags) tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
  }
  const topTag = Object.entries(tagCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const taskList = tasks.slice(0, 10).map((t: typeof tasks[0]) =>
    `- "${t.title}" (${t.tags[0] ?? "inne"}, ${t.xpValue} XP, ${t._count.subtasks} kroków)`
  ).join("\n");

  // Daily breakdown — tasks completed per weekday
  const DOW_LABELS = ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "Sb"];
  const dailyBreakdown: { day: string; tasks: number; habits: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const dEnd = new Date(d);
    dEnd.setHours(23, 59, 59, 999);
    const dayTasks = tasks.filter((t) => {
      const u = new Date(t.updatedAt);
      return u >= d && u <= dEnd;
    }).length;
    const dayHabits = habitLogs.filter((h) => {
      const hd = new Date(h.date);
      return hd >= d && hd <= dEnd;
    }).length;
    dailyBreakdown.push({ day: DOW_LABELS[d.getDay()], tasks: dayTasks, habits: dayHabits });
  }

  // Habit summary — unique habits logged this week
  const habitCounts: Record<string, { name: string; emoji: string; count: number }> = {};
  for (const log of habitLogs) {
    const key = log.habitId;
    if (!habitCounts[key]) habitCounts[key] = { name: log.habit.name, emoji: log.habit.emoji, count: 0 };
    habitCounts[key].count++;
  }
  const topHabits = Object.values(habitCounts).sort((a, b) => b.count - a.count).slice(0, 5);

  const prompt = `Jesteś coachem produktywności dla osób z ADHD. Przeanalizuj tydzień użytkownika i napisz krótki, motywujący raport po polsku.

Dane:
- Ukończone zadania: ${tasks.length}
- Zdobyte XP w tym tygodniu: ${totalXPThisWeek}
- Ukończone kroki: ${totalStepsThisWeek}
- Streak obecny: ${stats?.streakDays ?? 0} dni
- Średnie samopoczucie (1-5): ${avgMood ?? "brak danych"}
- Dominująca kategoria: ${topTag ?? "brak"}
- Lista zadań:
${taskList || "Brak ukończonych zadań w tym tygodniu."}

Napisz raport w 3 sekcjach (każda 1-2 zdania):
1. 🏆 Co osiągnąłeś — konkretne pochwały
2. 📈 Twój trend — obserwacje o wzorcach
3. 🎯 Na co zwrócić uwagę w przyszłym tygodniu — jeden konkretny tip

Bądź ciepły, bez oceniania. Jeśli tydzień był słaby — motywuj bez poczucia winy.`;

  let report = "Brak danych do wygenerowania raportu.";
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 400,
    });
    report = completion.choices[0]?.message?.content ?? report;
  } catch {
    report = `W tym tygodniu ukończyłeś ${tasks.length} zadań i zdobyłeś ${totalXPThisWeek} XP. Tak trzymaj!`;
  }

  return Response.json({
    report,
    stats: {
      tasksCompleted: tasks.length,
      xpEarned: totalXPThisWeek,
      stepsCompleted: totalStepsThisWeek,
      streakDays: stats?.streakDays ?? 0,
      avgMood,
      topTag,
      habitsLogged: habitLogs.length,
    },
    dailyBreakdown,
    topHabits,
  });
}
