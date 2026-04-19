import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ theme: null });

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { theme: true },
  });

  return Response.json({ theme: user?.theme ?? null });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { theme } = await req.json();
  const valid = ["default", "coral", "ocean", "warm", "midnight", "forest", "neon"];
  if (!valid.includes(theme)) return Response.json({ error: "Invalid theme" }, { status: 400 });

  await db.user.update({
    where: { id: session.user.id },
    data: { theme },
  });

  return Response.json({ ok: true, theme });
}
