import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

export async function GET(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search") ?? "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const offset = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (status && status !== "all") where.status = status;
    if (search) {
      where.OR = [
        { content: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const [feedbacks, total] = await Promise.all([
      db.feedback.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: offset,
        take: limit,
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      db.feedback.count({ where }),
    ]);

    return NextResponse.json({
      feedbacks,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching feedbacks:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const { id, status, replyText } = body;

    if (!id) {
      return NextResponse.json({ error: "Feedback ID is required" }, { status: 400 });
    }

    if (status && !["new", "read", "replied"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updated = await db.feedback.update({
      where: { id },
      data: { ...(status ? { status } : {}) },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    if (replyText && updated.email) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.RESEND_FROM ?? "Questly <noreply@questly.app>",
          to: updated.email,
          subject: "Odpowiedź na Twój feedback — Questly",
          html: `
            <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px;background:#FFFEF0">
              <div style="text-align:center;margin-bottom:24px">
                <div style="display:inline-block;width:64px;height:64px;background:#FFE500;border:3px solid #000;border-radius:12px;font-size:32px;line-height:64px;box-shadow:3px 3px 0 #000">Q</div>
              </div>
              <h2 style="font-weight:900;margin-bottom:16px">Odpowiedź od Questly 💬</h2>
              <div style="background:#fff;border:2px solid #000;border-radius:8px;padding:20px;margin-bottom:20px;white-space:pre-wrap;font-size:15px;line-height:1.6">${replyText.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>
              <a href="${process.env.NEXTAUTH_URL ?? "https://questly.app"}/app"
                style="display:inline-block;padding:12px 24px;background:#FFE500;color:#000;font-weight:900;border-radius:8px;border:2px solid #000;text-decoration:none;box-shadow:3px 3px 0 #000">
                Wróć do Questly →
              </a>
              <p style="margin-top:24px;color:#888;font-size:12px">Questly — pomocnik dla mózgów z ADHD</p>
            </div>
          `,
        });

        await db.feedback.update({ where: { id }, data: { status: "replied" } });
        return NextResponse.json({ ...updated, status: "replied" });
      } catch (emailErr) {
        console.error("Reply email error:", emailErr);
        return NextResponse.json({ error: "Feedback updated but email failed" }, { status: 207 });
      }
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating feedback:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Feedback ID is required" }, { status: 400 });
    }

    await db.feedback.delete({ where: { id } });
    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("Error deleting feedback:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
