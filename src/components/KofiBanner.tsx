"use client";

import { Heart, Zap, Coffee } from "lucide-react";

interface KofiBannerProps {
  variant?: "inline" | "modal";
  message?: string;
}

const KOFI_URL = process.env.NEXT_PUBLIC_KOFI_URL ?? "https://ko-fi.com";

export function KofiBanner({ variant = "inline", message }: KofiBannerProps) {
  const defaultMessage =
    "Osiągnąłeś darmowy limit. Wesprzyj Questly i odblokuj więcej!";

  if (variant === "modal") {
    return (
      <div
        className="p-4 rounded-xl text-center"
        style={{ backgroundColor: "#FFF0D6", border: "3px solid #000" }}
      >
        <p className="font-black text-sm mb-3">{message ?? defaultMessage}</p>
        <div className="flex flex-col gap-2">
          {/* $5 Premium - Unlimited */}
          <a
            href={`${KOFI_URL}/membership?ref=questly-premium`}
            target="_blank"
            rel="noopener noreferrer"
            className="nb-btn nb-btn-primary flex items-center justify-center gap-2"
            style={{ backgroundColor: "#FF5E5B", color: "#fff", border: "2px solid #000" }}
          >
            <Zap size={16} fill="currentColor" />
            $5/mies — Nielimitowane zadania i AI
          </a>
          {/* $2 Basic - Increased limits */}
          <a
            href={`${KOFI_URL}/membership?ref=questly-basic`}
            target="_blank"
            rel="noopener noreferrer"
            className="nb-btn nb-btn-ghost flex items-center justify-center gap-2"
            style={{ border: "2px solid #000" }}
          >
            <Coffee size={16} />
            $2/mies — 25 zadań, 20 AI dziennie
          </a>
          {/* One-time support */}
          <a
            href={`${KOFI_URL}?ref=questly-onetime`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1"
            style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}
          >
            <Heart size={12} fill="currentColor" />
            Jednorazowa wpłata — wesprzyj projekt
          </a>
          <p className="text-xs mt-1" style={{ color: "#888" }}>
            Po wsparciu odśwież stronę — limit zostanie zaktualizowany automatycznie.
          </p>
        </div>
      </div>
    );
  }

  return (
    <a
      href={`${KOFI_URL}?ref=questly-banner`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 rounded-xl font-bold text-sm transition-opacity hover:opacity-90"
      style={{ backgroundColor: "#FFF0D6", border: "2px solid #000" }}
    >
      <span className="text-xl">☕</span>
      <div className="flex-1">
        <span className="font-black block text-xs">Wesprzyj Questly na Ko-fi</span>
        <span className="font-medium text-xs" style={{ color: "#555" }}>
          Od $2/mies — więcej zadań i AI
        </span>
      </div>
      <Heart size={14} className="shrink-0" style={{ color: "#FF5E5B" }} />
    </a>
  );
}
