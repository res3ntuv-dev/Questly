import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService } from "@/lib/services/PlanService";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  let preferredSlot: string | null = null;
  try {
    const body = await req.json().catch(() => null);
    if (body?.preferredSlot && ["rano", "południe", "wieczór"].includes(body.preferredSlot)) {
      preferredSlot = body.preferredSlot as string;
    }
  } catch { /* ignore */ }

  // Check AI usage limits
  const planService = new PlanService();
  const reservation = await planService.reserveAIUsage(userId, "daily-plan");
  if (!reservation.allowed) {
    return Response.json(
      { error: "ai_limit", message: `Osiągnąłeś dzienny limit ${reservation.limit} użyć AI. Odświeży się jutro.` },
      { status: 429 }
    );
  }

  const tasks = await db.task.findMany({
    where: { userId, parentTaskId: null, deletedAt: null, status: { in: ["PENDING", "IN_PROGRESS"] } },
    include: { subtasks: { where: { status: "PENDING", deletedAt: null }, orderBy: { order: "asc" } } },
    orderBy: { createdAt: "asc" },
  });

  if (tasks.length === 0) {
    return Response.json({ plan: [], message: "Brak aktywnych zadań." });
  }

  const [stats, aiCtx, latestEnergy] = await Promise.all([
    db.userStats.findUnique({ where: { userId } }),
    db.aIContext.findUnique({ where: { userId } }),
    db.energyLog.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { level: true, createdAt: true },
    }),
  ]);

  const energyContext = latestEnergy
    ? `Ostatni poziom energii użytkownika: ${latestEnergy.level}/5 (${new Date(latestEnergy.createdAt).toLocaleString("pl-PL")}).`
    : "";

  const tasksForAI = tasks.map((t: typeof tasks[number]) => ({
    id: t.id,
    title: t.title,
    priority: t.priority,
    dueDate: t.dueDate ? t.dueDate.toISOString().split("T")[0] : null,
    pendingSteps: t.subtasks.length,
    estimatedMinutes: t.subtasks.reduce((sum: number, s: typeof t.subtasks[number]) => sum + (s.estimatedMinutes ?? 15), 0),
  }));

  const systemPrompt = `Jesteś asystentem pomagającym osobom z ADHD zaplanować dzień.
Masz listę zadań użytkownika. Zaproponuj optymalną kolejność na dziś.

Zasady priorytetyzacji:
- URGENT i HIGH priority idą pierwsze
- Zadania z bliskim deadlinem (dzisiaj/jutro) idą na górę
- Krótsze zadania (< 30 min łącznie) mogą iść pierwsze jako "quick wins" dla motywacji
- Maks 5 zadań na dzień dla ADHD

Odpowiedz TYLKO w JSON: {
  "plan": [
    {"id": "...", "reason": "krótkie uzasadnienie max 8 słów", "slot": "rano|południe|wieczór"}
  ],
  "tip": "jedno zdanie motywacyjne na dziś"
}
Nie dodawaj tekstu poza JSON.
Kontekst: ${aiCtx?.contextJSON ?? "{}"}
Poziom użytkownika: ${stats?.level ?? 1}, streak: ${stats?.streakDays ?? 0} dni
${energyContext}
${latestEnergy && latestEnergy.level <= 2 ? "Energia niska — priorytetyzuj krótkie, łatwe zadania jako pierwsze." : ""}
${latestEnergy && latestEnergy.level >= 4 ? "Energia wysoka — możesz zaplanować wymagające zadania jako pierwsze." : ""}
${preferredSlot ? `Użytkownik preferuje pracę porą dnia: ${preferredSlot}. Staraj się przypisywać zadania do tego slotu lub sąsiednich.` : ""}`;

  const userPrompt = `Zadania:\n${JSON.stringify(tasksForAI, null, 2)}`;

  let raw = "{}";
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.3,
      max_tokens: 600,
    });
    raw = completion.choices[0]?.message?.content ?? "{}";
  } catch {
    return Response.json({ error: "Błąd komunikacji z AI. Spróbuj ponownie." }, { status: 503 });
  }

  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("no json");
    const parsed = JSON.parse(jsonMatch[0]);

    const planWithTitles = (parsed.plan ?? []).map((item: { id: string; reason: string; slot: string }) => {
      const task = tasks.find((t: typeof tasks[number]) => t.id === item.id);
      return {
        id: item.id,
        title: task?.title ?? item.id,
        priority: task?.priority ?? "NORMAL",
        dueDate: task?.dueDate ? task.dueDate.toISOString().split("T")[0] : null,
        pendingSteps: task?.subtasks.length ?? 0,
        estimatedMinutes: task?.subtasks.reduce((sum: number, s: typeof task.subtasks[number]) => sum + (s.estimatedMinutes ?? 15), 0) ?? 0,
        reason: item.reason,
        slot: item.slot,
      };
    });

    return Response.json({ plan: planWithTitles, tip: parsed.tip ?? null });
  } catch {
    return Response.json({ error: "Błąd parsowania AI." }, { status: 500 });
  }
}
