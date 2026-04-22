import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { NextRequest } from "next/server"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const IP_REGEX = /^(\d{1,3}\.){3}\d{1,3}$|^[0-9a-fA-F:]+$/;

function isValidIP(ip: string): boolean {
  return IP_REGEX.test(ip) && ip.length <= 45;
}

export function getClientIP(req: NextRequest | Request): string {
  const headers = req.headers;

  const xff = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (xff && isValidIP(xff)) return xff;

  const xri = headers.get("x-real-ip")?.trim();
  if (xri && isValidIP(xri)) return xri;

  const xci = headers.get("x-client-ip")?.trim();
  if (xci && isValidIP(xci)) return xci;

  return "unknown";
}
