"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trophy, Flame, Zap, Loader2 } from "lucide-react";
import Link from "next/link";
import { getLevelTitle } from "@/lib/levels";

type Entry = {
  rank: number;
  name: string;
  totalXP: number;
  level: number;
  streakDays: number;
  isMe: boolean;
};

type LeaderboardData = {
  entries: Entry[];
  myRank: number | null;
  optIn: boolean;
};

const RANK_COLORS = ["#FFE500", "#e0e0e0", "#FF8C42"];
const RANK_EMOJI = ["🥇", "🥈", "🥉"];

export default function LeaderboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [mode, setMode] = useState<"weekly" | "alltime">("alltime");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      setLoading(true);
      fetch(`/api/leaderboard?mode=${mode}`)
        .then((r) => r.json())
        .then((d) => { setData(d); setLoading(false); });
    }
  }, [status, mode]);

  async function toggleOptIn() {
    if (!data) return;
    setToggling(true);
    const res = await fetch("/api/user/leaderboard-opt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optIn: !data.optIn }),
    });
    const d = await res.json();
    setData((prev) => prev ? { ...prev, optIn: d.optIn } : prev);
    // Odśwież listę
    const lb = await fetch(`/api/leaderboard?mode=${mode}`).then((r) => r.json());
    setData(lb);
    setToggling(false);
  }

  if (loading || status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px" }}>
            <ArrowLeft size={18} /> Wróć
          </Link>
          <span className="font-black text-lg flex items-center gap-2">
            <Trophy size={20} /> Leaderboard
          </span>
          <button
            onClick={toggleOptIn}
            disabled={toggling}
            className={`nb-btn ${data?.optIn ? "nb-btn-ghost" : "nb-btn-primary"}`}
            style={{ padding: "6px 12px", fontSize: "0.8rem" }}
          >
            {toggling ? <Loader2 size={14} className="animate-spin" /> : data?.optIn ? "Wypisz mnie" : "Dołącz!"}
          </button>
        </div>
      </header>

      {/* Mode switcher */}
      <div className="max-w-2xl mx-auto px-4 pt-5 flex gap-2">
        {([["alltime", "🏆 All-time"], ["weekly", "📅 Ten tydzień"]] as const).map(([val, label]) => (
          <button
            key={val}
            onClick={() => setMode(val)}
            className="nb-btn flex-1 justify-center"
            style={{
              padding: "8px",
              backgroundColor: mode === val ? "#000" : "#fff",
              color: mode === val ? "#FFE500" : "#000",
              fontWeight: mode === val ? 900 : 600,
            }}
          >
            {label}
          </button>
        ))}
      </div>


      <main className="max-w-2xl mx-auto px-4 py-8">
        {!data?.optIn && (
          <div
            className="nb-card p-6 mb-6"
            style={{ backgroundColor: "#FFE500" }}
          >
            <p className="font-black text-lg mb-2 text-center">🏆 Dołącz do rankingu</p>
            <p className="font-medium text-sm mb-4" style={{ color: "#333" }}>
              Rywalizuj z innymi użytkownikami Questly — zdobywaj XP, buduj passę i wspinaj się w górę listy.
            </p>
            <div className="space-y-2 mb-4">
              {[
                { icon: "🔒", text: "Widoczny tylko Twój pseudonim — email i dane prywatne są ukryte" },
                { icon: "⚡", text: "Każdy ukończony krok i nawyk przekłada się na XP w rankingu" },
                { icon: "🚪", text: "Możesz wypisać się w każdej chwili jednym kliknięciem" },
              ].map(({ icon, text }) => (
                <div key={text} className="flex items-start gap-2">
                  <span style={{ fontSize: "14px", flexShrink: 0 }}>{icon}</span>
                  <p className="text-xs font-medium" style={{ color: "#333" }}>{text}</p>
                </div>
              ))}
            </div>
            <button
              onClick={toggleOptIn}
              disabled={toggling}
              className="nb-btn nb-btn-primary w-full justify-center"
              style={{ padding: "12px" }}
            >
              {toggling ? <Loader2 size={16} className="animate-spin" /> : "Dołącz do rankingu!"}
            </button>
          </div>
        )}

        {data?.myRank && (
          <div className="nb-card p-4 mb-4 flex items-center justify-between" style={{ backgroundColor: "#B8FF57" }}>
            <span className="font-black">Twoja pozycja</span>
            <span className="font-black text-2xl">#{data.myRank}</span>
          </div>
        )}

        {data?.entries.length === 0 ? (
          <div className="nb-card p-10 text-center" style={{ backgroundColor: "#fff" }}>
            <p className="text-4xl mb-3">🏜️</p>
            <p className="font-black text-lg">Pusto tutaj!</p>
            <p className="font-medium mt-1" style={{ color: "#555" }}>Bądź pierwszy — kliknij „Dołącz!"</p>
          </div>
        ) : (
          <div className="space-y-2">
            {data?.entries.map((entry) => (
              <div
                key={entry.rank}
                className="nb-card p-4 flex items-center gap-4"
                style={{
                  backgroundColor: entry.isMe ? "#B8FF57" : entry.rank <= 3 ? RANK_COLORS[entry.rank - 1] : "#fff",
                  transform: entry.isMe ? "translate(-2px,-2px)" : "none",
                  boxShadow: entry.isMe ? "5px 5px 0px #000" : undefined,
                }}
              >
                {/* Rank */}
                <div
                  className="flex-shrink-0 font-black text-xl w-10 text-center"
                >
                  {entry.rank <= 3 ? RANK_EMOJI[entry.rank - 1] : `#${entry.rank}`}
                </div>

                {/* Avatar */}
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg flex-shrink-0"
                  style={{ backgroundColor: "#000", color: "#FFE500", border: "2px solid #000" }}
                >
                  {entry.name[0].toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-black truncate">
                    {entry.name} {entry.isMe && <span style={{ fontSize: "0.7rem" }}>(Ty)</span>}
                  </p>
                  <p className="text-xs font-bold" style={{ color: "#555" }}>
                    Poz. {entry.level} — {getLevelTitle(entry.level)}
                  </p>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="flex items-center gap-1">
                    <Flame size={14} strokeWidth={2.5} style={{ color: "#FF6B6B" }} />
                    <span className="font-bold text-sm">{entry.streakDays}d</span>
                  </div>
                  <div className="flex items-center gap-1 nb-badge" style={{ backgroundColor: "#FFE500" }}>
                    <Zap size={12} strokeWidth={2.5} />
                    <span className="font-black text-sm">{entry.totalXP}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
