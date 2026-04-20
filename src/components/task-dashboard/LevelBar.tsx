"use client";

import { Trophy } from "lucide-react";
import { getLevelTitle } from "@/lib/levels";
import type { UserStatsState } from "@/hooks/useUserStats";

interface LevelBarProps {
  stats: UserStatsState;
}

export function LevelBar({ stats }: LevelBarProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Trophy size={18} strokeWidth={2.5} />
          <span className="font-black">
            Poziom {stats.level} — {getLevelTitle(stats.level)}
          </span>
        </div>
        <span className="text-sm font-bold" style={{ color: "#555" }}>
          {stats.xpInCurrentLevel}/{stats.xpForNext} XP
        </span>
      </div>
      <div
        className="w-full rounded-full"
        style={{ height: "14px", backgroundColor: "#e0e0e0", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.min(100, (stats.xpInCurrentLevel / stats.xpForNext) * 100)}%`,
            backgroundColor: "#B8FF57",
            borderRight: stats.xpProgress > 0 ? "2px solid #000" : "none",
          }}
        />
      </div>
    </div>
  );
}
