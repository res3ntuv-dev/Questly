import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService } from "@/lib/services/PlanService";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  // Check AI usage limits
  const planService = new PlanService();
  const reservation = await planService.reserveAIUsage(userId, "checkin");
  if (!reservation.allowed) {
    return Response.json(
      { error: "ai_limit", message: `Osiągnąłeś dzienny limit ${reservation.limit} użyć AI. Odświeży się jutro.` },
      { status: 429 }
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [doneTasks, checkin, stats] = await Promise.all([
    db.task.findMany({
      where: { userId, status: "DONE", updatedAt: { gte: today } },
      select: { title: true, xpValue: true },
    }),
    db.dailyCheckin.findFirst({
      where: { userId, date: { gte: today } },
      orderBy: { createdAt: "desc" },
    }),
    db.userStats.findUnique({ where: { userId } }),
  ]);

  const totalXP = doneTasks.reduce((s: number, t: { xpValue: number }) => s + t.xpValue, 0);
  const moodLabels: Record<number, string> = { 1: "Rozkład 😵", 2: "Słabo 😔", 3: "Średnio 😐", 4: "Dobrze 😊", 5: "Na maksa 🔥" };
  const mood = checkin?.mood ?? 3;

  if (doneTasks.length === 0 && !checkin) {
    return Response.json({
      summary: "Nie mam jeszcze danych z dzisiaj — wróć po zrobieniu pierwszego kroku! 🧠",
      tip: "Zacznij od jednego małego zadania. Mniejszego niż myślisz.",
      xpToday: 0,
      doneCount: 0,
    });
  }

  const tasksList = doneTasks.map((t: { title: string; xpValue: number }) => `- ${t.title} (+${t.xpValue} XP)`).join("\n") || "Brak ukończonych zadań.";

  let summary = "";
  let tip = "";

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "user",
          content: `Jesteś wspierającym coachem ADHD. Podsumuj dzień użytkownika krótko i motywująco.

Dane:
- Nastrój: ${moodLabels[mood]}
- Zrobione dziś kroki: ${doneTasks.length}
- Zdobyte XP: ${totalXP}
- Streak: ${stats?.streakDays ?? 0} dni
- Lista ukończonych:
${tasksList}
${checkin?.notes ? `- Notatka: ${checkin.notes}` : ""}

Odpowiedz TYLKO w JSON:
{"summary": "2-3 zdania po polsku — co zrobiłeś, jak idzie, co osiągnąłeś. Bądź konkretny i ciepły.", "tip": "1 krótki tip na jutro, max 15 słów, po polsku"}`,
        },
      ],
      temperature: 0.6,
      max_tokens: 200,
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      summary = parsed.summary ?? "";
      tip = parsed.tip ?? "";
    }
  } catch {}

  if (!summary) {
    summary = doneTasks.length > 0
      ? `Dziś ukończyłeś ${doneTasks.length} krok${doneTasks.length === 1 ? "" : "i"} i zdobyłeś ${totalXP} XP. Niezły dzień!`
      : "Dziś był trudniejszy dzień — ale byłeś i to się liczy.";
    tip = "Jutro zacznij od jednego małego kroku.";
  }

  return Response.json({ summary, tip, xpToday: totalXP, doneCount: doneTasks.length });
}
