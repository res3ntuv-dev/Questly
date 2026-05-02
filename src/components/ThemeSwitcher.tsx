"use client";

import { useState, useEffect } from "react";
import { Moon, Sun, TreePine, Zap, Coffee } from "lucide-react";
import { applyTheme } from "./ThemeProvider";

const THEMES = [
  { id: "default", label: "Jasny", icon: Sun, color: "#FFE500" },
  { id: "midnight", label: "Nocny", icon: Moon, color: "#7c6af7" },
  { id: "forest", label: "Las", icon: TreePine, color: "#4ade80" },
  { id: "neon", label: "Neon", icon: Zap, color: "#00ffcc" },
  { id: "warm", label: "Ciepły", icon: Coffee, color: "#c17f3a" },
] as const;

export function ThemeSwitcher() {
  const [currentTheme, setCurrentTheme] = useState<string>("default");
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Load theme on mount
    fetch("/api/user/theme")
      .then((r) => r.json())
      .then((d) => {
        const theme = d.theme ?? "default";
        setCurrentTheme(theme);
        applyTheme(theme);
      })
      .catch(() => {});
  }, []);

  const handleThemeChange = async (themeId: string) => {
    setCurrentTheme(themeId);
    applyTheme(themeId);
    setIsOpen(false);
    setIsSaving(true);

    try {
      await fetch("/api/user/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: themeId }),
      });
    } catch {
      // Silent fail - theme is already applied locally
    } finally {
      setTimeout(() => setIsSaving(false), 500);
    }
  };

  const activeTheme = THEMES.find((t) => t.id === currentTheme) ?? THEMES[0];
  const Icon = activeTheme.icon;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="nb-btn nb-btn-ghost p-2 flex items-center gap-2"
        aria-label="Zmień motyw"
        aria-expanded={isOpen}
      >
        <Icon size={18} />
        <span className="hidden sm:inline text-sm font-bold">{activeTheme.label}</span>
        {isSaving && <span className="ml-1 w-2 h-2 rounded-full bg-[#B8FF57] animate-pulse" />}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 z-50 nb-card p-2 min-w-[160px]">
            {THEMES.map((theme) => {
              const ThemeIcon = theme.icon;
              const isActive = theme.id === currentTheme;
              return (
                <button
                  key={theme.id}
                  onClick={() => handleThemeChange(theme.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    isActive
                      ? "bg-[var(--muted)] font-bold"
                      : "hover:bg-[var(--muted)]"
                  }`}
                >
                  <div
                    className="w-6 h-6 rounded flex items-center justify-center"
                    style={{
                      backgroundColor: theme.color,
                      border: "2px solid #000",
                    }}
                  >
                    <ThemeIcon size={14} />
                  </div>
                  <span className="text-sm">{theme.label}</span>
                  {isActive && (
                    <span className="ml-auto text-xs">✓</span>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
