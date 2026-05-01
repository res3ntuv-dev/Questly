"use client";

import { useEffect, useState } from "react";
import { Zap, CheckCircle2, Loader2 } from "lucide-react";

type Challenge = {
  id: string;
  label: string;
  xpBonus: number;
  emoji: string;
};

export function DailyChallenge() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [completed, setCompleted] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [justClaimed, setJustClaimed] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/daily-challenge")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => {
        if (d?.challenge) {
          setChallenge(d.challenge);
          setCompleted(d.completed);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleClaim() {
    if (claiming || completed) return;
    setClaiming(true);
    const res = await fetch("/api/daily-challenge", { method: "POST" });
    const d = await res.json();
    setClaiming(false);
    if (d.claimed) {
      setCompleted(true);
      setJustClaimed(true);
      setTimeout(() => setJustClaimed(false), 3000);
    }
  }

  if (dismissed) return null;

  if (loading) {
    return (
      <div
        className="nb-card p-4 mb-6"
        style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "4px 4px 0px #000" }}
      >
        <div className="flex items-center gap-3 animate-pulse">
          <div className="rounded-xl flex-shrink-0" style={{ width: "36px", height: "36px", backgroundColor: "rgba(0,0,0,0.12)" }} />
          <div className="flex-1">
            <div className="rounded mb-2" style={{ height: "10px", width: "80px", backgroundColor: "rgba(0,0,0,0.12)" }} />
            <div className="rounded" style={{ height: "14px", width: "60%", backgroundColor: "rgba(0,0,0,0.12)" }} />
          </div>
          <div className="rounded-xl" style={{ width: "64px", height: "28px", backgroundColor: "rgba(0,0,0,0.12)" }} />
        </div>
      </div>
    );
  }

  if (!challenge) return null;

  return (
    <div
      className="nb-card p-4 mb-6 relative"
      style={{ backgroundColor: completed ? "#B8FF57" : "#FFE500", border: "3px solid #000", boxShadow: "4px 4px 0px #000" }}
    >
      <button
        onClick={() => setDismissed(true)}
        style={{ position: "absolute", top: "8px", right: "10px", background: "none", border: "none", cursor: "pointer", fontSize: "14px", color: "#555" }}
        aria-label="Zamknij"
      >✕</button>

      <div className="flex items-center gap-3 pr-6">
        <span style={{ fontSize: "2rem", lineHeight: 1 }}>{challenge.emoji}</span>
        <div className="flex-1">
          <p className="text-xs font-black mb-0.5" style={{ color: "#555", letterSpacing: "0.08em" }}>
            WYZWANIE DNIA
          </p>
          <p className="font-black text-base leading-tight">{challenge.label}</p>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <span className="nb-badge flex items-center gap-1" style={{ backgroundColor: "#000", color: "#FFE500", fontSize: "0.75rem" }}>
            <Zap size={12} /> +{challenge.xpBonus} XP
          </span>
          {!completed ? (
            <button
              onClick={handleClaim}
              disabled={claiming}
              className="nb-btn"
              style={{ padding: "5px 12px", fontSize: "0.8rem", backgroundColor: "#000", color: "#fff", border: "2px solid #000" }}
            >
              {claiming ? <Loader2 size={14} className="animate-spin" /> : "Zaliczyłem!"}
            </button>
          ) : (
            <span className="flex items-center gap-1 font-black text-sm" style={{ color: "#2d6a00" }}>
              <CheckCircle2 size={16} />
              {justClaimed ? "Zdobyto!" : "Zrobione"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
