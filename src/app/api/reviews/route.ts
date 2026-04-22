import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";

export const revalidate = 600;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendThankYouEmail(email: string, name: string) {
  if (!process.env.RESEND_API_KEY) {
    console.log(`[DEV] Thank-you email to ${email}`);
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
      subject: "Dziękujemy za opinię! 🙏",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#FFFEF0">
          <div style="text-align:center;margin-bottom:24px">
            <div style="display:inline-block;width:64px;height:64px;background:#FFE500;border:3px solid #000;border-radius:12px;font-size:32px;line-height:64px;box-shadow:3px 3px 0 #000">Q</div>
          </div>
          <h2 style="font-weight:900;margin-bottom:8px">Dzięki, ${escapeHtml(name)}! 🌟</h2>
          <p style="color:#555;margin-bottom:16px">
            Twoja opinia trafiła do nas i czeka na zatwierdzenie. Jeśli zdecydujemy się ją opublikować na landing page, pojawi się tam niebawem.
          </p>
          <p style="color:#555;margin-bottom:24px">
            Naprawdę dużo dla nas znaczy, że poświęciłeś/aś chwilę żeby ją napisać. Dzięki takim osobom jak Ty Questly staje się lepsze.
          </p>
          <a href="${process.env.NEXTAUTH_URL ?? "https://questly.app"}/app"
            style="display:inline-block;padding:14px 28px;background:#FFE500;color:#000;font-weight:900;border-radius:8px;border:3px solid #000;text-decoration:none;box-shadow:3px 3px 0 #000">
            Wróć do Questly →
          </a>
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

export async function GET() {
  const reviews = await db.review.findMany({
    where: { approved: true },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, age: true, tag: true, text: true, stars: true, createdAt: true },
  });
  return Response.json(reviews);
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";
  const { ok } = await rateLimit(`reviews:${ip}`, 3, 24 * 60 * 60 * 1000);
  if (!ok) {
    return Response.json({ error: "Dziękujemy! Możesz dodać opinię raz na dobę." }, { status: 429 });
  }

  const session = await auth();
  const body = await req.json();
  const { name, age, tag, text, stars } = body;

  if (!name || !text) return Response.json({ error: "Brak wymaganych pól" }, { status: 400 });
  if (typeof stars !== "number" || stars < 1 || stars > 5) return Response.json({ error: "Nieprawidłowa ocena" }, { status: 400 });
  if (text.length > 500) return Response.json({ error: "Opinia za długa (max 500 znaków)" }, { status: 400 });

  const review = await db.review.create({
    data: {
      userId: session?.user?.id ?? null,
      name: name.trim(),
      age: age?.trim() || null,
      tag: tag?.trim() || null,
      text: text.trim(),
      stars,
    },
  });

  if (session?.user?.email) {
    void sendThankYouEmail(session.user.email, name);
  }

  return Response.json({ ok: true, id: review.id }, { status: 201 });
}
