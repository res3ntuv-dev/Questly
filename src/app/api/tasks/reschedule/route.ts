import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService } from "@/lib/services/PlanService";
import Groq from "groq-sdk";
import { taskRescheduleSchema, validateRequest } from "@/lib/validations";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id as string;

  // Check AI usage limits
  const planService = new PlanService();
  const reservation = await planService.reserveAIUsage(userId, "reschedule");
  if (!reservation.allowed) {
    return Response.json(
      { error: "ai_limit", message: `Osiągnąłeś dzienny limit ${reservation.limit} użyć AI. Odświeży się jutro.` },
      { status: 429 }
    );
  }

  const validation = await validateRequest(req, taskRescheduleSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { taskId } = validation.data!;

  const task = await db.task.findFirst({
    where: { id: taskId, userId: session.user.id },
  });
  if (!task) return Response.json({ error: "Nie znaleziono zadania" }, { status: 404 });

  try {
    const today = new Date().toISOString().split("T")[0];
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `Jesteś asystentem pomagającym osobom z ADHD. Dziś jest ${today}. Zaproponuj nową datę deadline dla zadania które nie zostało zrobione na czas. Odpowiedz TYLKO w formacie JSON: {"newDate": "YYYY-MM-DD", "reason": "krótkie uzasadnienie (max 10 słów)"}`,
        },
        {
          role: "user",
          content: `Zadanie: "${task.title}". Oryginalny deadline: ${task.dueDate ? task.dueDate.toISOString().split("T")[0] : "brak"}. Priorytet: ${task.priority}.`,
        },
      ],
      temperature: 0.3,
      max_tokens: 100,
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON");
    const { newDate, reason } = JSON.parse(match[0]);

    const parsed = new Date(newDate);
    if (isNaN(parsed.getTime())) throw new Error("Invalid date");

    await db.task.update({
      where: { id: taskId },
      data: { dueDate: parsed },
    });

    return Response.json({ newDate, reason });
  } catch {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + 3);
    const newDate = fallback.toISOString().split("T")[0];
    await db.task.update({ where: { id: taskId }, data: { dueDate: fallback } });
    return Response.json({ newDate, reason: "Za 3 dni — spokojnie zdążysz." });
  }
}
