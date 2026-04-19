import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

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

  const { name, color } = await req.json();
  if (!name?.trim()) {
    return Response.json({ error: "Nazwa projektu jest wymagana." }, { status: 400 });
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
