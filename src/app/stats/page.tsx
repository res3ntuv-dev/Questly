"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Zap, Flame, TrendingUp, Clock } from "lucide-react";
import Link from "next/link";

type AnalyticsData = {
  byHour: number[];
  byDay: Record<string, number>;
  xpByDay: Record<string, number>;
  moodByDay: Record<string, number>;
  bestHour: number;
  thisWeek: number;
  avgPerDay: number;
  activeDays: number;
  totalXP: number;
  streakDays: number;
};

const HOUR_LABELS = ["0", "3", "6", "9", "12", "15", "18", "21"];
const MOOD_COLORS = ["", "#FF6B6B", "#FFB347", "#FFE500", "#B8FF57", "#00D4FF"];
const MOOD_LABELS = ["", "😵", "😔", "😐", "😊", "🔥"];

function formatHour(h: number) {
  return h === 0 ? "00:00" : `${String(h).padStart(2, "0")}:00`;
}

function getDayLabel(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
}

export default function StatsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/user/analytics")
        .then((r) => r.json())
        .then((d) => { setData(d); setLoading(false); });
    }
  }, [status]);

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  const maxHour = Math.max(...data.byHour, 1);
  const dayKeys = Object.keys(data.byDay);
  const maxDay = Math.max(...Object.values(data.byDay), 1);
  const maxXP = Math.max(...Object.values(data.xpByDay), 1);

  // Split days into weeks for heatmap (7 cols)
  const weeks: string[][] = [];
  for (let i = 0; i < dayKeys.length; i += 7) {
    weeks.push(dayKeys.slice(i, i + 7));
  }

  function heatColor(count: number) {
    if (count === 0) return "#f0f0f0";
    if (count <= 1) return "#FFE500";
    if (count <= 3) return "#B8FF57";
    if (count <= 6) return "#00D4FF";
    return "#000";
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      {/* HEADER */}
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px" }}>
            <ArrowLeft size={18} /> Wróć
          </Link>
          <span className="font-black text-lg">Statystyki</span>
          <Link href="/profile" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px", fontSize: "0.85rem" }}>
            Profil
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* TOP STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Zap, label: "Łączne XP", value: data.totalXP, color: "#FFE500" },
            { icon: Flame, label: "Streak", value: `${data.streakDays}d`, color: "#FF6B6B" },
            { icon: TrendingUp, label: "Ten tydzień", value: `${data.thisWeek} ✓`, color: "#B8FF57" },
            { icon: Clock, label: "Śr. dziennie", value: data.avgPerDay, color: "#00D4FF" },
          ].map((s) => (
            <div key={s.label} className="nb-card p-4 text-center" style={{ backgroundColor: s.color }}>
              <s.icon size={18} strokeWidth={2.5} className="mx-auto mb-1" />
              <p className="text-2xl font-black">{s.value}</p>
              <p className="text-xs font-bold" style={{ color: "#333" }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* HEATMAPA AKTYWNOŚCI */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <h2 className="text-lg font-black mb-1">Aktywność — ostatnie 30 dni</h2>
          <p className="text-xs font-medium mb-4" style={{ color: "#555" }}>
            Każdy kwadrat = jeden dzień. Kolor = liczba ukończonych kroków.
          </p>
          <div className="flex gap-1.5 flex-wrap">
            {dayKeys.map((day) => {
              const count = data.byDay[day] ?? 0;
              const mood = data.moodByDay[day];
              return (
                <div
                  key={day}
                  title={`${getDayLabel(day)}: ${count} kroków${mood ? ` · nastrój ${MOOD_LABELS[mood]}` : ""}`}
                  className="rounded-md cursor-default"
                  style={{
                    width: "28px",
                    height: "28px",
                    backgroundColor: heatColor(count),
                    border: "2px solid #000",
                    boxShadow: count > 0 ? "2px 2px 0px #000" : "none",
                    position: "relative",
                  }}
                >
                  {mood && count > 0 && (
                    <span style={{ position: "absolute", bottom: "-2px", right: "-2px", fontSize: "10px" }}>
                      {MOOD_LABELS[mood]}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs font-medium" style={{ color: "#555" }}>
            <span>Mniej</span>
            {["#f0f0f0", "#FFE500", "#B8FF57", "#00D4FF", "#000"].map((c) => (
              <div key={c} className="w-4 h-4 rounded" style={{ backgroundColor: c, border: "1.5px solid #000" }} />
            ))}
            <span>Więcej</span>
          </div>
        </div>

        {/* BAR CHART — GODZINY DNIA */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <h2 className="text-lg font-black mb-1">Najlepsza pora dnia</h2>
          <p className="text-xs font-medium mb-4" style={{ color: "#555" }}>
            Kiedy kończysz najwięcej kroków?
            {data.byHour[data.bestHour] > 0 && (
              <> Twój peak: <strong>{formatHour(data.bestHour)}</strong></>
            )}
          </p>
          <div className="flex items-end gap-1" style={{ height: "80px" }}>
            {data.byHour.map((count, h) => (
              <div
                key={h}
                title={`${formatHour(h)}: ${count} kroków`}
                className="flex-1 rounded-t-sm cursor-default transition-all"
                style={{
                  height: `${Math.max((count / maxHour) * 100, count > 0 ? 8 : 2)}%`,
                  backgroundColor: h === data.bestHour ? "#FF6B6B" : count > 0 ? "#FFE500" : "#e0e0e0",
                  border: "1.5px solid #000",
                  boxShadow: h === data.bestHour ? "2px 2px 0px #000" : "none",
                }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-1">
            {HOUR_LABELS.map((l) => (
              <span key={l} className="text-xs font-medium" style={{ color: "#aaa" }}>{l}</span>
            ))}
          </div>
        </div>

        {/* BAR CHART — ZADANIA PER DZIEŃ */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <h2 className="text-lg font-black mb-1">Ukończone kroki — ostatnie 30 dni</h2>
          <p className="text-xs font-medium mb-4" style={{ color: "#555" }}>
            Aktywnych dni: <strong>{data.activeDays}</strong> z 30
          </p>
          <div className="flex items-end gap-0.5" style={{ height: "80px" }}>
            {dayKeys.map((day) => {
              const count = data.byDay[day] ?? 0;
              return (
                <div
                  key={day}
                  title={`${getDayLabel(day)}: ${count} kroków`}
                  className="flex-1 rounded-t-sm cursor-default"
                  style={{
                    height: `${Math.max((count / maxDay) * 100, count > 0 ? 6 : 2)}%`,
                    backgroundColor: count > 0 ? "#B8FF57" : "#e0e0e0",
                    border: "1px solid #000",
                  }}
                />
              );
            })}
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs font-medium" style={{ color: "#aaa" }}>{getDayLabel(dayKeys[0])}</span>
            <span className="text-xs font-medium" style={{ color: "#aaa" }}>{getDayLabel(dayKeys[dayKeys.length - 1])}</span>
          </div>
        </div>

        {/* XP PER DZIEŃ */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <h2 className="text-lg font-black mb-1">XP zdobyte — ostatnie 30 dni</h2>
          <div className="flex items-end gap-0.5" style={{ height: "80px" }}>
            {dayKeys.map((day) => {
              const xp = data.xpByDay[day] ?? 0;
              return (
                <div
                  key={day}
                  title={`${getDayLabel(day)}: ${xp} XP`}
                  className="flex-1 rounded-t-sm cursor-default"
                  style={{
                    height: `${Math.max((xp / maxXP) * 100, xp > 0 ? 6 : 2)}%`,
                    backgroundColor: xp > 0 ? "#00D4FF" : "#e0e0e0",
                    border: "1px solid #000",
                  }}
                />
              );
            })}
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs font-medium" style={{ color: "#aaa" }}>{getDayLabel(dayKeys[0])}</span>
            <span className="text-xs font-medium" style={{ color: "#aaa" }}>{getDayLabel(dayKeys[dayKeys.length - 1])}</span>
          </div>
        </div>

        {/* MOOD HISTORY */}
        {Object.keys(data.moodByDay).length > 0 && (
          <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
            <h2 className="text-lg font-black mb-4">Historia nastroju</h2>
            <div className="flex gap-1.5 flex-wrap">
              {dayKeys.map((day) => {
                const mood = data.moodByDay[day];
                return (
                  <div
                    key={day}
                    title={`${getDayLabel(day)}: ${mood ? MOOD_LABELS[mood] : "brak"}`}
                    className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{
                      backgroundColor: mood ? MOOD_COLORS[mood] : "#f0f0f0",
                      border: "2px solid #000",
                      fontSize: "16px",
                    }}
                  >
                    {mood ? MOOD_LABELS[mood] : ""}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
