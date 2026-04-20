import { NextRequest } from "next/server";
import Groq from "groq-sdk";
import { rateLimit } from "@/lib/rate-limit";
import { demoDecomposeSchema, validateRequest } from "@/lib/validations";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";

  const { ok } = await rateLimit(`demo:${ip}`, 5, 60 * 60 * 1000);
  if (!ok) {
    return Response.json(
      { error: "Osiągnąłeś limit demo (5/h). Zarejestruj się — to darmowe!" },
      { status: 429 }
    );
  }

  const validation = await validateRequest(req, demoDecomposeSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { title } = validation.data!;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `Jesteś asystentem dla osób z ADHD. Rozbij zadanie na 3-5 małych, wykonalnych kroków po 10-25 minut każdy. Odpowiedz TYLKO w JSON: {"steps": [{"title": "...", "estimatedMinutes": 15}]}`,
        },
        { role: "user", content: `Zadanie: "${title}"` },
      ],
      temperature: 0.4,
      max_tokens: 400,
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("no json");
    const { steps } = JSON.parse(match[0]);
    return Response.json({ steps: steps ?? [] });
  } catch {
    return Response.json({ error: "Błąd AI. Spróbuj ponownie." }, { status: 503 });
  }
}
