import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export function isAdminEmail(email: string | null | undefined): boolean {
  const adminEmail = process.env.ADMIN_EMAIL;
  return !!adminEmail && email === adminEmail;
}

function isAllowedIp(ip: string | null): boolean {
  const whitelist = process.env.ADMIN_IP_WHITELIST;
  if (!whitelist) return true;
  if (!ip) return false;
  return whitelist.split(",").map((s) => s.trim()).includes(ip);
}

export async function requireAdmin(
  req?: NextRequest
): Promise<{ ok: true; email: string } | { ok: false; response: NextResponse }> {
  if (req) {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      req.headers.get("x-real-ip") ??
      null;
    if (!isAllowedIp(ip)) {
      return { ok: false, response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
    }
  }

  const session = await auth();
  if (!isAdminEmail(session?.user?.email)) {
    return { ok: false, response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { ok: true, email: session!.user!.email! };
}
