"use client";

import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/language-context";

export function SocialProofBar() {
  const { t } = useLanguage();
  const getText = (key: string) => t(key) as string;
  const [activeToday, setActiveToday] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/stats/users")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => { if (d?.activeToday) setActiveToday(d.activeToday); })
      .catch(() => {});
  }, []);

  return (
    <div style={{ borderTop: "3px solid #000", borderBottom: "3px solid #000", backgroundColor: "#000" }} className="py-3">
      <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-center gap-6 text-sm font-bold" style={{ color: "#FFE500" }}>
        <span>{getText("socialBar.designedForAdhd")}</span>
        <span style={{ color: "#444" }}>|</span>
        <span>{getText("socialBar.aiDecomposition")}</span>
        <span style={{ color: "#444" }}>|</span>
        <span>{getText("socialBar.freeForever")}</span>
        <span style={{ color: "#444" }}>|</span>
        <span>{getText("socialBar.pwa")}</span>
        {activeToday && activeToday > 2 && (
          <>
            <span style={{ color: "#444" }}>|</span>
            <span>{getText("socialBar.activeToday").replace("{count}", activeToday.toString())}</span>
          </>
        )}
      </div>
    </div>
  );
}
