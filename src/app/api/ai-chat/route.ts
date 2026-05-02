import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService } from "@/lib/services/PlanService";
import Groq from "groq-sdk";
import { rateLimit } from "@/lib/rate-limit";
import { aiChatSchema, validateRequest, sanitizeForAI } from "@/lib/validations";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

type Message = { role: "user" | "assistant"; content: string };

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { ok } = await rateLimit(`ai-chat:${session.user.id}`, 30, 60 * 1000);
  if (!ok) {
    return Response.json({ error: "Zbyt wiele wiadomości. Odczekaj chwilę." }, { status: 429 });
  }

  const userId = session.user.id as string;

  // Check AI usage limits
  const planService = new PlanService();
  const reservation = await planService.reserveAIUsage(userId, "ai-chat");
  if (!reservation.allowed) {
    return Response.json(
      { error: "ai_limit", message: `Osiągnąłeś dzienny limit ${reservation.limit} użyć AI. Odświeży się jutro.` },
      { status: 429 }
    );
  }
  
  const validation = await validateRequest(req, aiChatSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { messages } = validation.data!;
  
  // Sanitize all user messages to prevent prompt injection
  const sanitizedMessages = messages.map(m => ({
    ...m,
    content: sanitizeForAI(m.content)
  }));

  const [tasks, stats, aiCtx] = await Promise.all([
    db.task.findMany({
      where: { userId, parentTaskId: null, status: { in: ["PENDING", "IN_PROGRESS"] } },
      include: { subtasks: { where: { status: "PENDING" }, orderBy: { order: "asc" }, take: 3 } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    db.userStats.findUnique({ where: { userId } }),
    db.aIContext.findUnique({ where: { userId } }),
  ]);

  const tasksSummary = tasks.map((t: typeof tasks[number]) => ({
    title: t.title,
    priority: t.priority,
    dueDate: t.dueDate ? t.dueDate.toISOString().split("T")[0] : null,
    pendingSteps: t.subtasks.length,
    nextStep: t.subtasks[0]?.title ?? null,
  }));

  const systemPrompt = `Jesteś asystentem Questly — aplikacji dla osób z ADHD.
Pomagasz użytkownikowi planować, motywujesz go, odpowiadasz na pytania o jego zadania.
Bądź krótki, konkretny, ciepły. Używaj polskiego. Możesz używać emoji.
Nie generuj list zadań w kółko — rozmawiaj naturalnie.

Kontekst użytkownika:
- Poziom: ${stats?.level ?? 1}, XP: ${stats?.totalXP ?? 0}, Passa: ${stats?.streakDays ?? 0} dni
- Aktywne zadania (${tasksSummary.length}): ${JSON.stringify(tasksSummary)}
${aiCtx?.contextJSON ? `- Dodatkowy kontekst: ${aiCtx.contextJSON}` : ""}`;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        ...sanitizedMessages.slice(-10),
      ],
      temperature: 0.6,
      max_tokens: 400,
    });

    const reply = completion.choices[0]?.message?.content ?? "Przepraszam, spróbuj ponownie.";
    return Response.json({ reply });
  } catch {
    return Response.json({ error: "Błąd AI. Spróbuj ponownie." }, { status: 503 });
  }
}
