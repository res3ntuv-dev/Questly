import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { rateLimit } from "@/lib/rate-limit";
import { resetPasswordSchema, validateRequest } from "@/lib/validations";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";
  const { ok } = await rateLimit(`reset-password:${ip}`, 10, 15 * 60 * 1000);
  if (!ok) {
    return Response.json({ error: "Zbyt wiele prób. Spróbuj za chwilę." }, { status: 429 });
  }

  const validation = await validateRequest(req, resetPasswordSchema);
  if (validation.error) {
    return Response.json({ error: validation.error.message }, { status: validation.error.status });
  }

  const { token, password } = validation.data!;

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
