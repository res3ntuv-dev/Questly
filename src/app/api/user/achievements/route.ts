import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ACHIEVEMENTS } from "@/lib/achievements";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  let unlocked: string[] = [];
  try {
    const stats = await db.userStats.findUnique({
      where: { userId: session.user.id },
      select: { unlockedAchievements: true },
    });
    unlocked = (stats as { unlockedAchievements?: string[] } | null)?.unlockedAchievements ?? [];
  } catch {
    unlocked = [];
  }

  return Response.json({
    achievements: ACHIEVEMENTS.map((a) => ({
      ...a,
      check: undefined,
      unlocked: unlocked.includes(a.id),
    })),
    totalUnlocked: unlocked.length,
    total: ACHIEVEMENTS.length,
  });
}
