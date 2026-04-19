import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const CHALLENGES = [
  { id: "steps_3_before_noon", label: "Zrób 3 kroki przed 12:00", xpBonus: 30, emoji: "☀️" },
  { id: "steps_5_today", label: "Ukończ 5 kroków dzisiaj", xpBonus: 50, emoji: "⚡" },
  { id: "focus_mode_once", label: "Użyj Trybu Fokus raz", xpBonus: 25, emoji: "🎯" },
  { id: "no_skip_today", label: "Nie pomiń żadnego kroku", xpBonus: 40, emoji: "🔥" },
  { id: "task_done_today", label: "Ukończ całe zadanie", xpBonus: 60, emoji: "🏆" },
  { id: "checkin_done", label: "Zrób dzienny check-in", xpBonus: 20, emoji: "📋" },
  { id: "steps_2_morning", label: "Zrób 2 kroki przed 10:00", xpBonus: 35, emoji: "🌅" },
];

function getTodayChallenge() {
  const now = new Date();
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
  return CHALLENGES[dayOfYear % CHALLENGES.length];
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const challenge = getTodayChallenge();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const stats = await db.userStats.findUnique({ where: { userId: session.user.id } });
  const completedToday = stats?.unlockedAchievements?.includes(`challenge:${today.toISOString().split("T")[0]}:${challenge.id}`) ?? false;

  return Response.json({ challenge, completed: completedToday });
}

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const challenge = getTodayChallenge();
  const today = new Date().toISOString().split("T")[0];
  const key = `challenge:${today}:${challenge.id}`;

  const stats = await db.userStats.findUnique({ where: { userId: session.user.id } });
  if (stats?.unlockedAchievements?.includes(key)) {
    return Response.json({ alreadyClaimed: true });
  }

  await db.userStats.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id, totalXP: challenge.xpBonus, unlockedAchievements: [key] },
    update: {
      totalXP: { increment: challenge.xpBonus },
      unlockedAchievements: { push: key },
    },
  });

  return Response.json({ claimed: true, xpBonus: challenge.xpBonus });
}
