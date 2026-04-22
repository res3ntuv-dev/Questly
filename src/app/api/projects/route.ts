import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { projectCreateSchema, validateRequest } from "@/lib/validations";
import { PlanService } from "@/lib/services/PlanService";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await db.project.findMany({
    where: { userId: session.user.id as string },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, color: true },
  });

  return Response.json(projects);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const validation = await validateRequest(req, projectCreateSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { name, color } = validation.data!;
  const userId = session.user.id as string;

  // Check plan limits
  const planService = new PlanService();
  const canCreate = await planService.canCreateProject(userId);
  if (!canCreate) {
    const plan = await planService.getUserPlan(userId);
    const limits = PlanService.prototype.getPlanFeatures(plan);
    return Response.json(
      { error: "project_limit", message: `Osiągnąłeś limit projektów w planie ${limits.name}.` },
      { status: 403 }
    );
  }

  const project = await db.project.create({
    data: {
      userId: session.user.id as string,
      name: name.trim(),
      color: color ?? "#FFE500",
    },
    select: { id: true, name: true, color: true },
  });

  return Response.json(project, { status: 201 });
}
