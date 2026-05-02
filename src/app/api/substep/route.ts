import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService } from "@/lib/services/PlanService";
import Groq from "groq-sdk";
import { substepSchema, validateRequest } from "@/lib/validations";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  // Check AI usage limits
  const planService = new PlanService();
  const reservation = await planService.reserveAIUsage(userId, "substep");
  if (!reservation.allowed) {
    return Response.json(
      { error: "ai_limit", message: `Osiągnąłeś dzienny limit ${reservation.limit} użyć AI. Odświeży się jutro.` },
      { status: 429 }
    );
  }

  const validation = await validateRequest(req, substepSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { stepId } = validation.data!;

  const step = await db.task.findFirst({
    where: { id: stepId, userId },
  });

  if (!step || !step.parentTaskId) {
    return Response.json({ error: "Krok nie znaleziony" }, { status: 404 });
  }

  const aiContext = await db.aIContext.findUnique({ where: { userId } });
  const contextStr = aiContext?.contextJSON ? `\nKontekst użytkownika: ${aiContext.contextJSON}` : "";

  let substeps: { title: string; estimatedMinutes: number }[] = [];

  try {
    const prompt = `Masz do wykonania jeden krok zadania który jest zbyt trudny lub niejasny: "${step.title}" (szacowany czas: ${step.estimatedMinutes ?? 15} min).

Rozbij go na 2-4 MNIEJSZE pod-kroki. Każdy pod-krok musi:
- być bardzo konkretny i mieć jasny koniec
- trwać 5-10 minut
- być prostszy niż oryginalny krok
${contextStr}
Odpowiedz TYLKO w formacie JSON: [{"title": "...", "estimatedMinutes": 5}, ...]`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      max_tokens: 400,
    });

    const raw = completion.choices[0]?.message?.content ?? "[]";
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    substeps = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
  } catch {
    substeps = [
      { title: `Przeczytaj dokładnie: "${step.title}" i zapisz co konkretnie blokuje`, estimatedMinutes: 5 },
      { title: `Zrób pierwszy, najmniejszy fragment: ${step.title}`, estimatedMinutes: 8 },
    ];
  }

  if (!substeps.length) {
    return Response.json({ error: "Nie udało się rozbić kroku" }, { status: 500 });
  }

  // Pobierz aktualne subtaski żeby ustawić order
  const siblings = await db.task.findMany({
    where: { parentTaskId: step.parentTaskId, status: "PENDING" },
    orderBy: { order: "asc" },
  });

  const stepOrder = step.order ?? 0;
  const shift = substeps.length;

  // Critical: Atomic substep creation - shift orders, create substeps, skip original
  const created = await db.$transaction(async (tx) => {
    // Przesuń order wszystkich kroków >= stepOrder o liczbę nowych pod-kroków
    await tx.task.updateMany({
      where: {
        parentTaskId: step.parentTaskId,
        order: { gte: stepOrder },
        id: { not: stepId },
      },
      data: { order: { increment: shift } },
    });

    // Wstaw pod-kroki z order zaczynającym od stepOrder
    const createdTasks = await Promise.all(
      substeps.map((s, i) =>
        tx.task.create({
          data: {
            userId,
            parentTaskId: step.parentTaskId,
            title: s.title,
            estimatedMinutes: s.estimatedMinutes ?? 8,
            order: stepOrder + i,
            status: "PENDING",
            xpValue: 8,
          },
        })
      )
    );

    // Oznacz oryginalny krok jako SKIPPED
    await tx.task.update({
      where: { id: stepId },
      data: { status: "SKIPPED", order: stepOrder + shift + 100 },
    });

    return createdTasks;
  }, { maxWait: 5000, timeout: 10000 });

  return Response.json({ substeps: created });
}
