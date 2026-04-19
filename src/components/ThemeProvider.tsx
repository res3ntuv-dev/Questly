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

export function applyTheme(theme: string) {
  const html = document.documentElement;
  html.classList.forEach((cls) => {
    if (cls.startsWith("theme-")) html.classList.remove(cls);
  });
  if (theme !== "default") {
    html.classList.add(`theme-${theme}`);
  }
}
