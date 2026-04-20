import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { forgotPasswordSchema, validateRequest } from "@/lib/validations";

async function sendResetEmail(email: string, token: string) {
  const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password/${token}`;

  if (!process.env.RESEND_API_KEY) {
    console.log(`[DEV] Reset link: ${resetUrl}`);
    return;
  }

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
      subject: "Reset hasła — Questly",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
          <h2 style="font-weight:900;margin-bottom:16px">Reset hasła</h2>
          <p>Kliknij poniższy link aby ustawić nowe hasło. Link wygaśnie za <strong>1 godzinę</strong>.</p>
          <a href="${resetUrl}" style="display:inline-block;margin:24px 0;padding:12px 24px;background:#FFE500;color:#000;font-weight:900;border-radius:8px;border:3px solid #000;text-decoration:none">
            Ustaw nowe hasło
          </a>
          <p style="color:#888;font-size:0.85rem">Jeśli nie prosiłeś/aś o reset hasła, zignoruj tę wiadomość.</p>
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

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";
  const { ok } = await rateLimit(`forgot-password:${ip}`, 5, 15 * 60 * 1000);
  if (!ok) {
    return Response.json({ ok: true });
  }

  const validation = await validateRequest(req, forgotPasswordSchema);
  if (validation.error) {
    return Response.json({ ok: true });
  }

  const { email } = validation.data!;

  const user = await db.user.findUnique({ where: { email } });

  if (user) {
    await db.passwordResetToken.deleteMany({ where: { email } });

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    const { token } = await db.passwordResetToken.create({
      data: { email, expiresAt },
    });

    await sendResetEmail(email, token);
  }

  return Response.json({ ok: true });
}
