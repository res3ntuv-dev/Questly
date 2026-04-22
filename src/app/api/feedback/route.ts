import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      "unknown";
    const { ok } = await rateLimit(`feedback:${ip}`, 5, 60 * 60 * 1000);
    if (!ok) {
      return NextResponse.json({ error: "Zbyt wiele żądań. Spróbuj za godzinę." }, { status: 429 });
    }

    const session = await auth();
    const { feedback, email } = await request.json();
    const userId = session?.user?.id ?? null;

    if (!feedback || typeof feedback !== "string" || feedback.trim().length === 0) {
      return NextResponse.json(
        { error: "Feedback is required" },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || email.trim().length === 0) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Save feedback to database (using reviews table as temporary solution)
    const savedFeedback = await db.review.create({
      data: {
        text: feedback.trim(),
        name: email.trim(), // Using name field to store email
        userId: userId || null,
        approved: false, // Will use approved field as status indicator
        stars: 0, // Not used for feedback
      },
    });

    // Send notification email to admin
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    const adminEmailContent = `
Nowy feedback od użytkownika Questly:

Feedback: ${feedback.trim()}
Email: ${email.trim()}
User ID: ${userId || "Anonimowy"}
Data: ${new Date().toLocaleString("pl-PL")}
IP: ${request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "Nieznane"}
User-Agent: ${request.headers.get("user-agent") || "Nieznane"}
    `.trim();

    const adminNotification = await resend.emails.send({
      from: process.env.RESEND_FROM || "Questly <noreply@resend.dev>",
      to: process.env.ADMIN_EMAIL ?? process.env.RESEND_FROM ?? "admin@questly.app",
      subject: `Nowy feedback od Questly - ${new Date().toLocaleDateString("pl-PL")}`,
      text: adminEmailContent,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #FFE500; padding-bottom: 10px;">
            Nowy feedback od użytkownika Questly
          </h2>
          <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 16px; line-height: 1.5;">${escapeHtml(feedback.trim()).replace(/\n/g, "<br>")}</p>
          </div>
          <div style="color: #666; font-size: 14px;">
            <p><strong>Email:</strong> ${email.trim()}</p>
            <p><strong>User ID:</strong> ${userId || "Anonimowy"}</p>
            <p><strong>Data:</strong> ${new Date().toLocaleString("pl-PL")}</p>
            <p><strong>IP:</strong> ${request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "Nieznane"}</p>
          </div>
        </div>
      `,
    });

    // Send thank you email to user
    const thankYouEmail = await resend.emails.send({
      from: process.env.RESEND_FROM || "Questly <noreply@resend.dev>",
      to: email.trim(),
      subject: "Dziękujemy za Twój feedback! 🎉",
      text: `
Cześć!

Dziękujemy bardzo za Twój feedback dotyczący aplikacji Questly. Twoja opinia jest dla nas niezwykle cenna i pomoże nam w dalszym rozwoju aplikacji.

Przeczytamy każdy wiadomość i postaramy się wdrożyć Twoje sugestie.

Jeśli masz jakieś dodatkowe pytania, zawsze możesz do nas napisać.

Pozdrawiamy,
Zespół Questly 🚀
      `.trim(),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #FFFEF0; padding: 40px; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="width: 60px; height: 60px; background: #FFE500; border: 3px solid #000; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; font-weight: bold; margin-bottom: 20px;">
              Q
            </div>
            <h1 style="color: #333; margin: 0; font-size: 28px;">Dziękujemy za Twój feedback! 🎉</h1>
          </div>
          
          <div style="background: white; padding: 25px; border-radius: 8px; border: 2px solid #000; margin-bottom: 20px;">
            <p style="margin: 0 0 15px 0; font-size: 16px; line-height: 1.6;">
              Cześć!
            </p>
            <p style="margin: 0 0 15px 0; font-size: 16px; line-height: 1.6;">
              Dziękujemy bardzo za Twój feedback dotyczący aplikacji Questly. Twoja opinia jest dla nas niezwykle cenna i pomoże nam w dalszym rozwoju aplikacji.
            </p>
            <p style="margin: 0 0 15px 0; font-size: 16px; line-height: 1.6;">
              Przeczytamy każdą wiadomość i postaramy się wdrożyć Twoje sugestie.
            </p>
            <p style="margin: 0; font-size: 16px; line-height: 1.6;">
              Jeśli masz jakieś dodatkowe pytania, zawsze możesz do nas napisać.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="margin: 0; color: #666; font-size: 14px;">
              Pozdrawiamy,<br>
              Zespół Questly 🚀
            </p>
          </div>
        </div>
      `,
    });

    if (adminNotification.error || thankYouEmail.error) {
      console.error("Email errors:", { adminNotification, thankYouEmail });
    }

    return NextResponse.json(
      { 
        message: "Feedback sent successfully",
        id: savedFeedback.id
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Feedback API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
