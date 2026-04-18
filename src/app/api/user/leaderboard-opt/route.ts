import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { optIn } = await req.json();

    await (db.user.update as (args: object) => Promise<unknown>)({
      where: { id: session.user.id },
      data: { leaderboardOptIn: !!optIn },
    });

    return Response.json({ ok: true, optIn: !!optIn });
  } catch {
    return Response.json({ error: "DB nie jest zsynchronizowane — uruchom prisma db push" }, { status: 500 });
  }
}
