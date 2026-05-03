"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import type { AchievementRarity } from "@/lib/achievements";
import { ACCENT_COLORS } from "@/lib/constants";

const RARITY_COLORS: Record<AchievementRarity, string> = {
  common: "#e0e0e0",
  rare: ACCENT_COLORS.cyan,
  epic: ACCENT_COLORS.purple,
  legendary: ACCENT_COLORS.yellow,
};

const RARITY_LABELS: Record<AchievementRarity, string> = {
  common: "Zwykłe",
  rare: "Rzadkie",
  epic: "Epickie",
  legendary: "Legendarne",
};

type AchievementItem = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  rarity: AchievementRarity;
  color: string;
  unlocked: boolean;
};

type FilterType = "all" | "unlocked" | "locked" | AchievementRarity;

export default function AchievementsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("all");
  const [totalUnlocked, setTotalUnlocked] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/user/achievements")
      .then((r) => r.json())
      .then((data) => {
        setAchievements(data.achievements ?? []);
        setTotalUnlocked(data.totalUnlocked ?? 0);
        setTotal(data.total ?? 0);
      })
      .finally(() => setLoading(false));
  }, [status]);

  const filtered = achievements.filter((a) => {
    if (filter === "unlocked") return a.unlocked;
    if (filter === "locked") return !a.unlocked;
    if (filter === "common" || filter === "rare" || filter === "epic" || filter === "legendary") return a.rarity === filter;
    return true;
  });

  const pct = total > 0 ? Math.round((totalUnlocked / total) * 100) : 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header className="sticky top-0 z-40" style={{ borderBottom: "3px solid #000", backgroundColor: "var(--background)" }}>
        <div className="max-w-3xl mx-auto px-6 py-3 flex items-center gap-4">
          <a href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px", fontSize: "0.85rem" }}>
            <ArrowLeft size={16} /> Wróć
          </a>
          <h1 className="font-black text-lg flex-1">🏆 Osiągnięcia</h1>
          <span className="nb-badge" style={{ backgroundColor: "#FFE500" }}>
            {totalUnlocked}/{total}
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {/* Progress bar */}
        <div className="nb-card p-5 mb-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-black text-sm">Postęp ogólny</span>
            <span className="font-black text-sm">{pct}%</span>
          </div>
          <div className="w-full rounded-full overflow-hidden" style={{ height: "12px", backgroundColor: "#e0e0e0", border: "2px solid #000" }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${pct}%`, backgroundColor: pct === 100 ? "#FFE500" : "#B8FF57" }}
            />
          </div>
          <p className="text-xs font-bold mt-2" style={{ color: "#888" }}>
            {totalUnlocked} odblokowanych z {total}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(["all", "unlocked", "locked", "common", "rare", "epic", "legendary"] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="nb-btn"
              style={{
                padding: "4px 12px",
                fontSize: "0.75rem",
                fontWeight: 900,
                backgroundColor: filter === f ? "#000" : "#fff",
                color: filter === f ? "#FFE500" : "#000",
                border: "2px solid #000",
              }}
            >
              {f === "all" ? "Wszystkie" : f === "unlocked" ? "✓ Odblokowane" : f === "locked" ? "🔒 Zablokowane" : RARITY_LABELS[f as AchievementRarity]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="nb-card p-12 text-center" style={{ backgroundColor: "#fff" }}>
            <p className="text-4xl mb-3">🎯</p>
            <p className="font-black text-lg">Brak osiągnięć w tej kategorii</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtered.map((a) => (
              <div
                key={a.id}
                className="nb-card p-4 flex items-start gap-4"
                style={{
                  backgroundColor: a.unlocked ? "#fff" : "#f5f4e8",
                  opacity: a.unlocked ? 1 : 0.55,
                  borderLeft: `5px solid ${a.unlocked ? RARITY_COLORS[a.rarity] : "#ccc"}`,
                  position: "relative",
                }}
              >
                <div
                  className="flex items-center justify-center rounded-xl flex-shrink-0"
                  style={{
                    width: "52px",
                    height: "52px",
                    fontSize: "1.75rem",
                    backgroundColor: a.unlocked ? RARITY_COLORS[a.rarity] : "#e0e0e0",
                    border: "2px solid #000",
                    filter: a.unlocked ? "none" : "grayscale(1)",
                  }}
                >
                  {a.unlocked ? a.emoji : "🔒"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-black text-sm">{a.title}</p>
                    <span
                      className="font-black rounded-full"
                      style={{
                        fontSize: "0.55rem",
                        padding: "2px 6px",
                        backgroundColor: RARITY_COLORS[a.rarity],
                        border: "1.5px solid #000",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {RARITY_LABELS[a.rarity]}
                    </span>
                  </div>
                  <p className="text-xs font-medium mt-0.5" style={{ color: "#666" }}>{a.description}</p>
                  {a.unlocked && (
                    <span className="text-xs font-black mt-1 inline-block" style={{ color: "#B8FF57" }}>✓ Odblokowane</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
