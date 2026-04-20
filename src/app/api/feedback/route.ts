import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(request: NextRequest) {
  try {
    const { feedback, email } = await request.json();

    if (!feedback || typeof feedback !== "string" || feedback.trim().length === 0) {
      return NextResponse.json(
        { error: "Feedback is required" },
        { status: 400 }
      );
    }

    // Create email content
    const emailContent = `
Nowy feedback od użytkownika Questly:

Feedback: ${feedback.trim()}
${email ? `Email: ${email}` : "Email: Nie podano"}
Data: ${new Date().toLocaleString("pl-PL")}
IP: ${request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "Nieznane"}
User-Agent: ${request.headers.get("user-agent") || "Nieznane"}
    `.trim();

    // Send email using Resend
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    const response = await resend.emails.send({
      from: "feedback@questly.app",
      to: "res3ntuv.dev@gmail.com",
      subject: `Nowy feedback od Questly - ${new Date().toLocaleDateString("pl-PL")}`,
      text: emailContent,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #FFE500; padding-bottom: 10px;">
            Nowy feedback od użytkownika Questly
          </h2>
          <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 16px; line-height: 1.5;">${feedback.trim().replace(/\n/g, "<br>")}</p>
          </div>
          <div style="color: #666; font-size: 14px;">
            <p><strong>Email:</strong> ${email || "Nie podano"}</p>
            <p><strong>Data:</strong> ${new Date().toLocaleString("pl-PL")}</p>
            <p><strong>IP:</strong> ${request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "Nieznane"}</p>
          </div>
        </div>
      `,
    });

    if (response.error) {
      console.error("Email service error:", response.error);
      
      // Fallback: log to console for development
      console.log("FEEDBACK (email failed):", emailContent);
      
      // Still return success to user, but note the email issue
      return NextResponse.json(
        { 
          message: "Feedback received (email delivery may be delayed)",
          warning: "Email service unavailable - feedback logged"
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { message: "Feedback sent successfully" },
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
