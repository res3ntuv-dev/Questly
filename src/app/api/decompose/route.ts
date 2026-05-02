import { NextRequest } from "next/server";
import Groq from "groq-sdk";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService } from "@/lib/services/PlanService";
import { decomposeSchema, validateRequest, sanitizeForAI } from "@/lib/validations";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const validation = await validateRequest(req, decomposeSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { title, mood, dueDate } = validation.data!;
  const sanitizedTitle = sanitizeForAI(title.trim());

  const userId = session.user.id as string;

  // Atomic reservation: check limit AND reserve slot in one transaction
  const planService = new PlanService();
  const reservation = await planService.reserveAIUsage(userId, "decompose");

  if (!reservation.allowed) {
    const plan = await planService.getUserPlan(userId);
    return Response.json(
      { error: "ai_limit", message: `Osiągnąłeś dzienny limit ${reservation.limit} dekompozycji AI. Odświeży się jutro${plan === "FREE" ? " lub wesprzyj Questly na Ko-fi" : ""}.` },
      { status: 429 }
    );
  }

  const aiCtx = await db.aIContext.findUnique({ where: { userId } });

  let context = "";
  if (aiCtx?.contextJSON) context = aiCtx.contextJSON;

  const moodMap: Record<string, string> = {
    great: "Użytkownik czuje się świetnie — możesz dać kroki po 20-25 minut.",
    ok: "Użytkownik czuje się średnio — kroki po 15-20 minut.",
    bad: "Użytkownik czuje się źle / ma mało energii — kroki po 10-15 minut, bardzo konkretne i małe.",
  };

  const moodInstruction = (mood ? moodMap[mood] : undefined) || moodMap.ok;

  let deadlineInstruction = "";
  if (dueDate) {
    const due = new Date(dueDate);
    const now = new Date();
    const daysLeft = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 0) {
      deadlineInstruction = `\nUWAGA: Termin minął lub jest dzisiaj! Kroki muszą być bardzo małe (5-10 min), max 4 kroki, skupione na najważniejszych częściach.`;
    } else if (daysLeft === 1) {
      deadlineInstruction = `\nDeadline: JUTRO. Kroki po 10-15 minut, maks 4-5 kroków, priorytet na rzeczy które muszą być zrobione.`;
    } else if (daysLeft <= 3) {
      deadlineInstruction = `\nDeadline: za ${daysLeft} dni. Rozłóż pracę równomiernie, kroki po 15-20 min.`;
    } else {
      deadlineInstruction = `\nDeadline: za ${daysLeft} dni. Możesz zaplanować spokojnie.`;
    }
  }

  const VALID_TAGS = ["praca", "nauka", "zdrowie", "dom", "finanse", "projekt", "kreatywność", "inne"];

  const systemPrompt = `Jesteś asystentem pomagającym osobom z ADHD rozbijać zadania na małe, wykonalne kroki.
${moodInstruction}${deadlineInstruction}
Zasady:
- Każdy krok to jedna konkretna czynność z jasnym końcem
- Kroki mają tytuł (max 8 słów) i szacowany czas w minutach
- Wygeneruj od 3 do 6 kroków
- Sklasyfikuj zadanie do jednej kategorii: ${VALID_TAGS.join(", ")}
- Odpowiedz TYLKO w formacie JSON: {"tag": "...", "steps": [{"title": "...", "estimatedMinutes": 15}, ...]}
- Nie dodawaj żadnego tekstu poza JSON${context ? `\n\nKontekst użytkownika:\n${context}` : ""}`;

  const userPrompt = `Zadanie: "${sanitizedTitle}"`;

  // Retry logic with exponential backoff
  const MAX_RETRIES = 3;
  const BASE_DELAY = 500;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const completion = await groq.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.4,
        max_tokens: 800,
      });

      const raw = completion.choices[0]?.message?.content || "{}";

      let steps: { title: string; estimatedMinutes: number }[] = [];
      let tag = "inne";
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        steps = parsed.steps ?? [];
        tag = VALID_TAGS.includes(parsed.tag) ? parsed.tag : "inne";
      }

      return Response.json({ steps, tag, remaining: reservation.remaining });
    } catch (error) {
      const isRetryable = error instanceof Error && (
        error.message?.includes("503") ||
        error.message?.includes("rate limit") ||
        error.message?.includes("timeout")
      );

      if (!isRetryable || attempt === MAX_RETRIES) {
        return Response.json({ error: "Błąd generowania kroków. Spróbuj ponownie." }, { status: 503 });
      }

      // Exponential backoff: 500ms, 1000ms, 2000ms
      await new Promise(resolve => setTimeout(resolve, BASE_DELAY * Math.pow(2, attempt - 1)));
    }
  }

  // Should never reach here, but TypeScript requires it
  return Response.json({ error: "Błąd generowania kroków. Spróbuj ponownie." }, { status: 503 });
}
