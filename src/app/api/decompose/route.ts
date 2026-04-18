import { NextRequest } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  const { title, context, mood } = await req.json();

  if (!title?.trim()) {
    return Response.json({ error: "Tytuł zadania jest wymagany." }, { status: 400 });
  }

  const moodMap: Record<string, string> = {
    great: "Użytkownik czuje się świetnie — możesz dać kroki po 20-25 minut.",
    ok: "Użytkownik czuje się średnio — kroki po 15-20 minut.",
    bad: "Użytkownik czuje się źle / ma mało energii — kroki po 10-15 minut, bardzo konkretne i małe.",
  };

  const moodInstruction = moodMap[mood] || moodMap.ok;

  const systemPrompt = `Jesteś asystentem pomagającym osobom z ADHD rozbijać zadania na małe, wykonalne kroki.
${moodInstruction}
Zasady:
- Każdy krok to jedna konkretna czynność z jasnym końcem
- Kroki mają tytuł (max 8 słów) i szacowany czas w minutach
- Wygeneruj od 3 do 6 kroków
- Odpowiedz TYLKO w formacie JSON (tablica obiektów)
- Format: [{"title": "...", "estimatedMinutes": 15}, ...]
- Nie dodawaj żadnego tekstu poza JSON${context ? `\n\nKontekst użytkownika:\n${context}` : ""}`;

  const userPrompt = `Zadanie: "${title}"`;

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.4,
    max_tokens: 800,
  });

  const raw = completion.choices[0]?.message?.content || "[]";

  let steps: { title: string; estimatedMinutes: number }[] = [];
  try {
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    steps = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
  } catch {
    return Response.json({ error: "Błąd parsowania odpowiedzi AI." }, { status: 500 });
  }

  return Response.json({ steps });
}
