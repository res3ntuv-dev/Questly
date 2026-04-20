import { db } from "@/lib/db";

export const revalidate = 900;

export async function GET() {
  try {
    const [count, activeToday] = await Promise.all([
      db.user.count(),
      db.userStats.count({
        where: { lastActiveDate: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      }),
    ]);
    // Round to nearest 10 to avoid exposing exact user counts
    return Response.json({
      count: Math.floor(count / 10) * 10,
      activeToday: Math.floor(activeToday / 10) * 10,
    });
  } catch {
    return Response.json({ count: 0, activeToday: 0 });
  }
}
