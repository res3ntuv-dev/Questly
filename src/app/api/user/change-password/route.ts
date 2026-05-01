import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id as string;

  let body: { currentPassword?: string; newPassword?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const { currentPassword, newPassword } = body;

  if (!newPassword || newPassword.length < 8) {
    return Response.json({ error: "Nowe hasło musi mieć min. 8 znaków" }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { id: userId }, select: { password: true } });

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  if (user.password) {
    if (!currentPassword) {
      return Response.json({ error: "Podaj aktualne hasło" }, { status: 400 });
    }
    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) {
      return Response.json({ error: "Nieprawidłowe aktualne hasło" }, { status: 400 });
    }
  }

  const hashed = await bcrypt.hash(newPassword, 12);
  await db.user.update({ where: { id: userId }, data: { password: hashed } });

  return Response.json({ ok: true });
}
