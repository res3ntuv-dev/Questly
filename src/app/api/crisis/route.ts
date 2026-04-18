import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

function ruleBasedPlan(blocking: string, mustDo: string): { title: string; estimatedMinutes: number }[] {
  return [
    { title: `Weź 3 głębokie oddechy i usiądź wygodnie`, estimatedMinutes: 2 },
    { title: `Napisz na kartce: co teraz blokujesz — "${blocking}"`, estimatedMinutes: 5 },
    { title: `Zrób JEDEN najmniejszy krok w: "${mustDo}"`, estimatedMinutes: 15 },
    { title: `Zrób 5 min przerwy — wstań, napij się wody`, estimatedMinutes: 5 },
    { title: `Kontynuuj "${mustDo}" — kolejne 20 minut`, estimatedMinutes: 20 },
    { title: `Oceń postęp i zdecyduj co dalej`, estimatedMinutes: 5 },
  ];
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { blocking, timeAvailable, mustDo } = await req.json();

  if (!mustDo?.trim()) {
    return Response.json({ error: "Podaj co musi być zrobione." }, { status: 400 });
  }

  try {
    const prompt = `Jesteś coachem dla osoby z ADHD w trybie kryzysowym.

Sytuacja:
- Co blokuje: "${blocking || "nie wiem"}"
- Dostępny czas: ${timeAvailable || "2 godziny"}
- Co MUSI być zrobione: "${mustDo}"

Wygeneruj konkretny plan awaryjny. Zasady:
- Pierwsze zadanie to ZAWSZE coś bardzo małego (2-5 min) żeby przełamać blokadę
- Kroki po 10-20 minut, max 6-8 kroków
- Każdy krok to jedna konkretna czynność z jasnym końcem
- Zacznij od zadań przełamujących blokadę, potem właściwa praca
- Odpowiedz TYLKO w formacie JSON: [{"title": "...", "estimatedMinutes": 15}, ...]`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      max_tokens: 600,
    });

    const raw = completion.choices[0]?.message?.content || "[]";
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    const steps = jsonMatch ? JSON.parse(jsonMatch[0]) : ruleBasedPlan(blocking, mustDo);

    return Response.json({ steps, aiGenerated: true });
  } catch {
    return Response.json({
      steps: ruleBasedPlan(blocking, mustDo),
      aiGenerated: false,
    });
  }
}
