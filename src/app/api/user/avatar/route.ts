import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE_BYTES = 500_000; // ~375KB base64 = ~500KB string

function validateAvatarBase64(base64: string): { valid: boolean; error?: string } {
  // Check size
  if (base64.length > MAX_SIZE_BYTES) {
    return { valid: false, error: "Plik za duży (max ~375KB)" };
  }

  // Check if it's a valid data URL format
  const dataUrlRegex = /^data:image\/(jpeg|png|webp|gif);base64,/;
  if (!dataUrlRegex.test(base64)) {
    return { valid: false, error: "Nieprawidłowy format. Wymagany: data:image/jpeg;base64,..." };
  }

  // Extract MIME type
  const mimeMatch = base64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
  if (!mimeMatch) {
    return { valid: false, error: "Nieprawidłowy format MIME" };
  }

  const mimeType = mimeMatch[1];
  if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
    return { valid: false, error: `Dozwolone formaty: ${ALLOWED_IMAGE_TYPES.join(", ")}` };
  }

  // Validate base64 content (should be valid characters)
  const base64Content = base64.split(",")[1];
  if (!base64Content || !/^[A-Za-z0-9+/=]+$/.test(base64Content)) {
    return { valid: false, error: "Nieprawidłowa zawartość base64" };
  }

  return { valid: true };
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { avatarBase64 } = await req.json();
  if (!avatarBase64) return Response.json({ error: "Missing avatarBase64" }, { status: 400 });

  const validation = validateAvatarBase64(avatarBase64);
  if (!validation.valid) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  await db.user.update({
    where: { id: session.user.id },
    data: { avatarBase64 },
  });

  return Response.json({ ok: true });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  await db.user.update({
    where: { id: session.user.id },
    data: { avatarBase64: null },
  });

  return Response.json({ ok: true });
}
