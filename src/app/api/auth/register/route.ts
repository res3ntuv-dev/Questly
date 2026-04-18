import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json();

  if (!email || !password) {
    return Response.json({ error: "Email i hasło są wymagane." }, { status: 400 });
  }

  if (password.length < 8) {
    return Response.json({ error: "Hasło musi mieć co najmniej 8 znaków." }, { status: 400 });
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return Response.json({ error: "Ten email jest już zajęty." }, { status: 409 });
  }

  const hashed = await bcrypt.hash(password, 12);

  const user = await db.user.create({
    data: {
      name: name || null,
      email,
      password: hashed,
      stats: { create: {} },
      subscription: { create: {} },
    },
  });

  return Response.json({ id: user.id, email: user.email }, { status: 201 });
}
