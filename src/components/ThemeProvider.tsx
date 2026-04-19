"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";

export function ThemeProvider() {
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/user/theme")
        .then((r) => r.json())
        .then((d) => {
          const theme = d.theme;
          if (!theme) {
            const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            applyTheme(prefersDark ? "midnight" : "default");
          } else {
            applyTheme(theme);
          }
        })
        .catch(() => {});
    } else if (status === "unauthenticated") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (prefersDark) applyTheme("midnight");
    }
  }, [status]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    function onChange(e: MediaQueryListEvent) {
      fetch("/api/user/theme")
        .then((r) => r.json())
        .then((d) => {
          if (!d.theme || d.theme === "default") {
            applyTheme(e.matches ? "midnight" : "default");
          }
        })
        .catch(() => { if (e.matches) applyTheme("midnight"); });
    }
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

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
