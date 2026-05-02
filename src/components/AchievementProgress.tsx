"use client";

import { useEffect, useState } from "react";
import { getNextAchievements, type AchievementProgress } from "@/lib/achievements-progress";
import { useLanguage } from "@/lib/language-context";

interface AchievementProgressProps {
  stats: {
    totalXP: number;
    level: number;
    streakDays: number;
  };
}

export function AchievementProgressWidget({ stats }: AchievementProgressProps) {
  const { tString } = useLanguage();
  const [achievements, setAchievements] = useState<AchievementProgress[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    // Estimate derived stats
    const stepsCompleted = Math.floor(stats.totalXP / 10);
    const derivedStats = {
      totalXP: stats.totalXP,
      level: stats.level,
      streakDays: stats.streakDays,
      stepsCompleted,
      tasksCompleted: Math.floor(stepsCompleted / 4), // Estimate
      crisisUsed: 0, // Not tracked in current stats
      checkinsCount: 0, // Not tracked in current stats
    };

    const next = getNextAchievements(derivedStats, isExpanded ? 10 : 3);
    setAchievements(next);
  }, [stats, isExpanded]);

  if (achievements.length === 0) {
    return (
      <div className="nb-card p-4 mb-4">
        <p className="font-bold text-center text-[#555]">
          🎉 {tString("achievements.allComplete")}
        </p>
      </div>
    );
  }

  return (
    <div className="nb-card p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-black text-sm">{tString("achievements.nextUp")}</h3>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs font-bold text-[#555] hover:text-black"
        >
          {isExpanded ? "←" : "→"}
        </button>
      </div>

      <div className="space-y-3">
        {achievements.map((achievement) => (
          <div key={achievement.id} className="flex items-center gap-3">
            <span className="text-xl">{achievement.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm truncate">
                  {achievement.title}
                </span>
                <span className="text-xs font-medium text-[#555]">
                  {achievement.current}/{achievement.target}
                </span>
              </div>
              <div className="h-2 bg-[var(--muted)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${achievement.percentage}%`,
                    backgroundColor: achievement.color,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {!isExpanded && achievements.length >= 3 && (
        <button
          onClick={() => setIsExpanded(true)}
          className="w-full mt-3 text-xs font-bold text-[#555] hover:text-black"
        >
          {tString("achievements.showMore")} ↓
        </button>
      )}
    </div>
  );
}
