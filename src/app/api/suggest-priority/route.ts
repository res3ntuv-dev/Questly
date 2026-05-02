import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService } from "@/lib/services/PlanService";
import Groq from "groq-sdk";
import { suggestPrioritySchema, validateRequest } from "@/lib/validations";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  // Check AI usage limits
  const planService = new PlanService();
  const reservation = await planService.reserveAIUsage(userId, "suggest-priority");
  if (!reservation.allowed) {
    return Response.json(
      { error: "ai_limit", message: `Osiągnąłeś dzienny limit ${reservation.limit} użyć AI. Odświeży się jutro.` },
      { status: 429 }
    );
  }

  const validation = await validateRequest(req, suggestPrioritySchema);
  if (validation.error) {
    return Response.json({ priority: "NORMAL", reason: "" });
  }

  const { title } = validation.data!;

  const aiContext = await db.aIContext.findUnique({ where: { userId } });
  const contextStr = aiContext?.contextJSON?.trim()
    ? `\nKontekst użytkownika (projekty, terminy, nawyki):\n${aiContext.contextJSON}`
    : "";

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "user",
          content: `Oceń priorytet zadania: "${title}"${contextStr}

Zwróć TYLKO JSON w formacie:
{"priority": "LOW"|"MEDIUM"|"HIGH"|"URGENT", "reason": "max 10 słów po polsku dlaczego"}

Wytyczne:
- URGENT: deadline dziś/jutro, egzamin, coś się wali
- HIGH: ważne w tym tygodniu, projekt szkolny/zawodowy  
- MEDIUM: bez pilnego terminu, rutynowe
- LOW: kiedyś, opcjonalne, miłe żeby zrobić`,
        },
      ],
      temperature: 0.2,
      max_tokens: 80,
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const priorityMap: Record<string, string> = { LOW: "LOW", MEDIUM: "NORMAL", NORMAL: "NORMAL", HIGH: "HIGH", URGENT: "URGENT" };
      const mapped = priorityMap[parsed.priority?.toUpperCase()];
      if (mapped) {
        return Response.json({ priority: mapped, reason: parsed.reason ?? "" });
      }
    }
  } catch {}

  return Response.json({ priority: "NORMAL", reason: "" });
}
