import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const emailSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
});

function isAdmin(email: string | null | undefined) {
  return email === process.env.ADMIN_EMAIL;
}

// POST - Subscribe to Pro waitlist
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = emailSchema.safeParse(body);

    if (!result.success) {
      return Response.json(
        { error: "Nieprawidłowy adres email" },
        { status: 400 }
      );
    }

    const { email } = result.data;
    const normalizedEmail = email.toLowerCase().trim();

    // Check if email already exists
    const existing = await db.proWaitlist.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return Response.json(
        { message: "Już jesteś na liście!", alreadySubscribed: true },
        { status: 200 }
      );
    }

    // Create new entry
    await db.proWaitlist.create({
      data: { email: normalizedEmail },
    });

    return Response.json(
      { message: "Zapisano! Powiadomimy Cię gdy PRO będzie dostępne." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Pro waitlist error:", error);
    return Response.json(
      { error: "Wystąpił błąd. Spróbuj ponownie." },
      { status: 500 }
    );
  }
}

// GET - Get waitlist count (public) or full list (admin only)
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const isAdminUser = isAdmin(session?.user?.email);

    // Public endpoint - just return count
    if (!isAdminUser) {
      const count = await db.proWaitlist.count();
      return Response.json({ count });
    }

    // Admin endpoint - return full list with pagination
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    const [entries, total] = await Promise.all([
      db.proWaitlist.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.proWaitlist.count(),
    ]);

    return Response.json({
      entries,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Pro waitlist get error:", error);
    return Response.json(
      { error: "Wystąpił błąd" },
      { status: 500 }
    );
  }
}
