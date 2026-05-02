import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id as string;

  const [sent, received] = await Promise.all([
    db.accountabilityPair.findMany({
      where: { requesterId: userId },
      include: {
        partner: { select: { id: true, name: true, image: true } },
      },
    }),
    db.accountabilityPair.findMany({
      where: { partnerId: userId },
      include: {
        requester: { select: { id: true, name: true, image: true } },
      },
    }),
  ]);

  return Response.json({ sent, received });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id as string;

  const { shareToken } = await req.json();
  if (!shareToken) return Response.json({ error: "Token wymagany" }, { status: 400 });

  const tokenRow = await db.shareToken.findUnique({ where: { token: shareToken } });
  if (!tokenRow) return Response.json({ error: "Nieprawidłowy token" }, { status: 404 });
  if (tokenRow.userId === userId) return Response.json({ error: "Nie możesz zaprosić siebie" }, { status: 400 });

  const existing = await db.accountabilityPair.findUnique({
    where: { requesterId_partnerId: { requesterId: userId, partnerId: tokenRow.userId } },
  });
  if (existing) return Response.json({ error: "Zaproszenie już wysłane" }, { status: 409 });

  const pair = await db.accountabilityPair.create({
    data: { requesterId: userId, partnerId: tokenRow.userId },
    include: { partner: { select: { id: true, name: true, image: true } } },
  });

  return Response.json(pair, { status: 201 });
}
