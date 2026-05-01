"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";

export function ThemeProvider() {
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/user/theme")
        .then((r) => r.json())
        .then((d) => { applyTheme(d.theme ?? "default"); })
        .catch(() => {});
    }
  }, [status]);

  return null;
}

const THEME_META_COLORS: Record<string, string> = {
  default: "#FFFEF0",
  midnight: "#0f0f1a",
  forest: "#0d1f0d",
  neon: "#050510",
  warm: "#fdf6ec",
};

export function applyTheme(theme: string) {
  const html = document.documentElement;
  html.classList.forEach((cls) => {
    if (cls.startsWith("theme-")) html.classList.remove(cls);
  });
  if (theme !== "default") {
    html.classList.add(`theme-${theme}`);
  }
  const color = THEME_META_COLORS[theme] ?? THEME_META_COLORS.default;
  let meta = document.querySelector<HTMLMetaElement>("meta[name='theme-color']");
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.appendChild(meta);
  }
  meta.content = color;
}
