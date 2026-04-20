import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { registerSchema, validateRequest } from "@/lib/validations";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";
  const { ok } = await rateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
  if (!ok) {
    return Response.json({ error: "Zbyt wiele prób. Spróbuj za godzinę." }, { status: 429 });
  }

  const validation = await validateRequest(req, registerSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { name, email: rawEmail, password } = validation.data!;
  const email = rawEmail.toLowerCase().trim();

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return Response.json({ error: "Ten email jest już zajęty." }, { status: 409 });
  }

  const hashed = await bcrypt.hash(password, 12);

  const user = await db.user.create({
    data: {
      name: name || null,
      email,
      password: hashed,
      stats: { create: {} },
      subscription: { create: {} },
    },
  });

  if (process.env.RESEND_API_KEY) {
    const firstName = escapeHtml((name as string | undefined)?.split(" ")[0] ?? "Hej");
    const appUrl = process.env.NEXTAUTH_URL ?? "https://questly.app";
    
    // 10 second timeout for external API
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM ?? "Questly <noreply@questly.app>",
          to: email,
          subject: "Witaj w Questly! 🧠 Oto 3 pierwsze kroki",
          html: `
            <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px;background:#FFFEF0">
              <div style="text-align:center;margin-bottom:24px">
                <div style="display:inline-block;width:64px;height:64px;background:#FFE500;border:3px solid #000;border-radius:12px;font-size:32px;line-height:64px;box-shadow:3px 3px 0 #000">Q</div>
              </div>
              <h2 style="font-weight:900;font-size:1.6rem;margin-bottom:8px">Cześć, ${firstName}! 👋</h2>
              <p style="color:#555;margin-bottom:28px;font-size:1rem;line-height:1.6">
                Witaj w Questly — aplikacji zaprojektowanej dla mózgu z ADHD.<br>
                Oto 3 rzeczy które warto zrobić na start:
              </p>
              <div style="background:#fff;border:2px solid #000;border-radius:12px;padding:20px;margin-bottom:24px;box-shadow:3px 3px 0 #000">
                <p style="margin:0 0 12px;font-weight:900">1️⃣ Dodaj pierwsze zadanie</p>
                <p style="margin:0 0 20px;color:#555;font-size:0.9rem">Wpisz cokolwiek — AI rozbije to na małe kroki gotowe do działania.</p>
                <p style="margin:0 0 12px;font-weight:900">2️⃣ Ustaw kontekst AI</p>
                <p style="margin:0 0 20px;color:#555;font-size:0.9rem">W Profilu wpisz kim jesteś, co robisz, jakie masz priorytety. AI będzie trafniej pomagać.</p>
                <p style="margin:0 0 12px;font-weight:900">3️⃣ Zrób Daily Check-in</p>
                <p style="margin:0;color:#555;font-size:0.9rem">Każdego ranka 30 sekund planowania = cały dzień pod kontrolą.</p>
              </div>
              <a href="${appUrl}/app"
                style="display:inline-block;padding:14px 32px;background:#FFE500;color:#000;font-weight:900;border-radius:8px;border:3px solid #000;text-decoration:none;box-shadow:3px 3px 0 #000;font-size:1rem">
                Zacznij teraz →
              </a>
              <p style="margin-top:32px;color:#aaa;font-size:0.8rem">
                Questly · Masz pytania? Odpowiedz na tego maila.<br>
                <a href="${appUrl}/profile" style="color:#aaa">Ustawienia konta</a>
              </p>
            </div>
          `,
        }),
        signal: controller.signal,
      });
    } catch {
      // Silently fail - email is not critical
    } finally {
      clearTimeout(timeout);
    }
  }

  return Response.json({ id: user.id, email: user.email }, { status: 201 });
}
