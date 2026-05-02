import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";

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

  const passwordSchema = z.string()
    .min(8, "Hasło musi mieć min. 8 znaków")
    .max(100, "Hasło zbyt długie")
    .regex(/[a-z]/, "Hasło musi zawierać małą literę")
    .regex(/[A-Z]/, "Hasło musi zawierać wielką literę")
    .regex(/[0-9]/, "Hasło musi zawierać cyfrę")
    .regex(/[^A-Za-z0-9]/, "Hasło musi zawierać znak specjalny");

  const parsed = passwordSchema.safeParse(newPassword);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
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

  const hashed = await bcrypt.hash(parsed.data, 12);
  await db.user.update({ where: { id: userId }, data: { password: hashed } });

  return Response.json({ ok: true });
}
