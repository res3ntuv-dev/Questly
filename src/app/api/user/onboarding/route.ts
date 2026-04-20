import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ onboardingDone: true });

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { onboardingDone: true },
    });

    return Response.json({ onboardingDone: user?.onboardingDone ?? false });
  } catch (err) {
    console.error("[GET /api/user/onboarding] Error:", err);
    return Response.json({ onboardingDone: true });
  }
}

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

    await db.user.update({
      where: { id: session.user.id },
      data: { onboardingDone: true },
    });

    return Response.json({ ok: true });
  } catch (err) {
    console.error("[POST /api/user/onboarding] Error:", err);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
