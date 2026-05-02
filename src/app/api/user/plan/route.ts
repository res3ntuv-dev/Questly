import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PlanService, PLAN_LIMITS } from "@/lib/services/PlanService";

const planService = new PlanService();
const FREE_TASK_LIMIT = PLAN_LIMITS.FREE.maxActiveTasks;
const FREE_AI_DAILY_LIMIT = PLAN_LIMITS.FREE.maxAIDecompositionsPerDay;

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;
  const plan = await planService.getUserPlan(userId);
  const taskLimit = PLAN_LIMITS[plan].maxActiveTasks;
  const aiLimit = PLAN_LIMITS[plan].maxAIDecompositionsPerDay;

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
