import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;
  const shareToken = await db.shareToken.findUnique({ where: { userId } });
  return Response.json({ token: shareToken?.token ?? null });
}

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  const shareToken = await db.shareToken.upsert({
    where: { userId },
    create: { userId },
    update: { token: crypto.randomUUID() },
  });

  return Response.json({ token: shareToken.token });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  await db.shareToken.deleteMany({ where: { userId } });
  return Response.json({ ok: true });
}
