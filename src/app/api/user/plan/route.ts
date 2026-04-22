import { auth } from "@/lib/auth";
import { getUserPlan, getTaskLimit, getAILimit, FREE_TASK_LIMIT, FREE_AI_DAILY_LIMIT } from "@/lib/plan";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;
  const plan = await getUserPlan(userId);
  const taskLimit = getTaskLimit(plan);
  const aiLimit = getAILimit(plan);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sub = await db.subscription.findUnique({ where: { userId } }) as any;

  return Response.json({
    plan,
    isFree: plan === "FREE",
    isSupporter: plan.startsWith("SUPPORTER"),
    isMembership: plan === "SUPPORTER_BASIC" || plan === "SUPPORTER_PREMIUM",
    taskLimit,
    aiLimit,
    freeTaskLimit: FREE_TASK_LIMIT,
    freeAiLimit: FREE_AI_DAILY_LIMIT,
    expiresAt: sub?.expiresAt ?? null,
    kofiType: sub?.kofiType ?? null,
    kofiTier: sub?.kofiTier ?? null,
  });
}
