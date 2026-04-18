import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const { token, password } = await req.json();
  if (!token || !password) return Response.json({ error: "Brak danych" }, { status: 400 });
  if (password.length < 8) return Response.json({ error: "Hasło musi mieć min. 8 znaków" }, { status: 400 });

  const record = await db.passwordResetToken.findUnique({ where: { token } });
  if (!record) return Response.json({ error: "Nieprawidłowy lub wygasły link" }, { status: 400 });
  if (record.expiresAt < new Date()) {
    await db.passwordResetToken.delete({ where: { token } });
    return Response.json({ error: "Link wygasł — wygeneruj nowy" }, { status: 400 });
  }

  const hashed = await bcrypt.hash(password, 12);
  await db.user.update({ where: { email: record.email }, data: { password: hashed } });
  await db.passwordResetToken.delete({ where: { token } });

  return Response.json({ ok: true });
}
