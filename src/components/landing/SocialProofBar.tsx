"use client";

import { useLanguage } from "@/lib/language-context";
import { useLandingStats } from "@/hooks/useLandingStats";

export function SocialProofBar() {
  const { tString: getText } = useLanguage();
  const { activeToday } = useLandingStats();

  return (
    <div style={{ borderTop: "3px solid #000", borderBottom: "3px solid #000", backgroundColor: "#000" }} className="py-3">
      <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-center gap-6 text-sm font-bold" style={{ color: "#FFE500" }}>
        {[
          getText("socialBar.designedForAdhd"),
          getText("socialBar.aiDecomposition"),
          getText("socialBar.freeForever"),
          getText("socialBar.pwa"),
          ...(activeToday && activeToday > 2 ? [getText("socialBar.activeToday").replace("{count}", activeToday.toString())] : []),
        ].map((item, i, arr) => (
          <span key={i} className="flex items-center gap-6">
            {item}
            {i < arr.length - 1 && <span style={{ color: "#444" }}>|</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
