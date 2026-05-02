"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Zap, Flame, TrendingUp, Clock, BarChart2, Star, AlertTriangle } from "lucide-react";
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
  distractionsByType: Record<string, number>;
  distractionsByDay: Record<string, number>;
  totalDistractions: number;
};

const MOOD_COLORS = ["", "#FF6B6B", "#FFB347", "#FFE500", "#B8FF57", "#00D4FF"];
const MOOD_LABELS = ["", "😵", "😔", "😐", "😊", "🔥"];
const MOOD_NAMES = ["", "Fatalny", "Słaby", "Przeciętny", "Dobry", "Świetny"];
const DAY_LETTERS = ["N", "P", "W", "Ś", "C", "P", "S"];

function formatHour(h: number) {
  return `${String(h).padStart(2, "0")}:00`;
}

function getDayLabel(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
}

function heatColor(count: number) {
  if (count === 0) return "#f0f0f0";
  if (count <= 1) return "#FFE500";
  if (count <= 3) return "#B8FF57";
  if (count <= 6) return "#00D4FF";
  return "#FF6B6B";
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8" style={{ color: "#aaa" }}>
      <BarChart2 size={32} strokeWidth={1.5} className="mb-2" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export default function StatsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      setLoading(true);
      fetch(`/api/user/analytics?days=${days}`)
        .then((r) => r.json())
        .then((d) => { setData(d); setLoading(false); });
    }
  }, [status, days]);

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
  const totalDone = Object.values(data.byDay).reduce((a, b) => a + b, 0);
  const totalXPEarned = Object.values(data.xpByDay).reduce((a, b) => a + b, 0);
  const hasTasks = totalDone > 0;
  const hasHourData = data.byHour.some((v) => v > 0);

  // bestHour only valid when there is data
  const validBestHour = hasHourData ? data.bestHour : null;

  // Mood entries — only days that have a mood
  const moodEntries = dayKeys
    .filter((d) => data.moodByDay[d] !== undefined)
    .map((d) => ({ day: d, mood: data.moodByDay[d] }));

  // Average mood
  const avgMood = moodEntries.length > 0
    ? Math.round((moodEntries.reduce((a, b) => a + b.mood, 0) / moodEntries.length) * 10) / 10
    : null;

  // For heatmap: figure out day of week for first day to align columns
  const firstDayOfWeek = dayKeys.length > 0 ? new Date(dayKeys[0]).getDay() : 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      {/* Days switcher sticky */}
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px" }}>
            <ArrowLeft size={18} /> Wróć
          </Link>
          <span className="font-black text-lg">Statystyki</span>
          <div className="flex gap-1">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className="nb-btn"
                style={{
                  padding: "5px 10px",
                  fontSize: "0.8rem",
                  backgroundColor: days === d ? "#000" : "#fff",
                  color: days === d ? "#FFE500" : "#000",
                  fontWeight: days === d ? 900 : 600,
                }}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* TOP STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Zap, label: "Łączne XP", value: data.totalXP, color: "#FFE500" },
            { icon: Flame, label: "Streak", value: `${data.streakDays} dni`, color: "#FF6B6B" },
            { icon: TrendingUp, label: "Ten tydzień", value: `${data.thisWeek} kroków`, color: "#B8FF57" },
            { icon: Clock, label: "Śr. dziennie", value: `${data.avgPerDay} kr.`, color: "#00D4FF" },
          ].map((s) => (
            <div key={s.label} className="nb-card p-4 text-center" style={{ backgroundColor: s.color }}>
              <s.icon size={18} strokeWidth={2.5} className="mx-auto mb-1" />
              <p className="text-2xl font-black">{s.value}</p>
              <p className="text-xs font-bold" style={{ color: "#333" }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* SECONDARY STATS */}
        <div className="grid grid-cols-3 gap-3">
          <div className="nb-card p-4 text-center" style={{ backgroundColor: "#fff" }}>
            <p className="text-2xl font-black">{totalDone}</p>
            <p className="text-xs font-bold" style={{ color: "#555" }}>Kroków łącznie</p>
          </div>
          <div className="nb-card p-4 text-center" style={{ backgroundColor: "#fff" }}>
            <p className="text-2xl font-black">{data.activeDays}</p>
            <p className="text-xs font-bold" style={{ color: "#555" }}>Aktywnych dni</p>
          </div>
          <div className="nb-card p-4 text-center" style={{ backgroundColor: "#fff" }}>
            <p className="text-2xl font-black">{totalXPEarned} <span className="text-sm font-bold">XP</span></p>
            <p className="text-xs font-bold" style={{ color: "#555" }}>XP ({days} dni)</p>
          </div>
        </div>

        {/* HEATMAPA AKTYWNOŚCI */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <h2 className="text-lg font-black mb-1">Aktywność — ostatnie {days} dni</h2>
          <p className="text-xs font-medium mb-4" style={{ color: "#555" }}>
            Kolor = liczba ukończonych kroków w danym dniu
          </p>
          {/* Day of week headers */}
          <div className="flex gap-1.5 mb-1">
            {DAY_LETTERS.map((l, i) => (
              <div key={i} className="text-center font-black" style={{ width: "28px", fontSize: "9px", color: "#aaa" }}>{l}</div>
            ))}
          </div>
          {/* Grid: pad first row with empty cells */}
          <div className="flex flex-wrap gap-1.5">
            {/* Padding cells for alignment */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`pad-${i}`} style={{ width: "28px", height: "28px" }} />
            ))}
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
                    flexShrink: 0,
                  }}
                >
                  {mood && count > 0 && (
                    <span style={{ position: "absolute", bottom: "-3px", right: "-3px", fontSize: "9px", lineHeight: 1 }}>
                      {MOOD_LABELS[mood]}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs font-medium" style={{ color: "#555" }}>
            <span>Mniej</span>
            {[
              { color: "#f0f0f0", label: "0" },
              { color: "#FFE500", label: "1" },
              { color: "#B8FF57", label: "2–3" },
              { color: "#00D4FF", label: "4–6" },
              { color: "#FF6B6B", label: "7+" },
            ].map(({ color, label }) => (
              <div key={color} className="flex items-center gap-1">
                <div style={{ width: "14px", height: "14px", backgroundColor: color, border: "1.5px solid #000", borderRadius: "3px" }} />
                <span style={{ fontSize: "9px", color: "#888" }}>{label}</span>
              </div>
            ))}
            <span>Więcej</span>
          </div>
        </div>

        {/* BAR CHART — GODZINY DNIA */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-black mb-1">Najlepsza pora dnia</h2>
              <p className="text-xs font-medium" style={{ color: "#555" }}>
                Kiedy kończysz najwięcej kroków?
              </p>
            </div>
            {validBestHour !== null && (
              <div className="nb-badge" style={{ backgroundColor: "#FF6B6B", flexShrink: 0 }}>
                <Star size={11} strokeWidth={2.5} className="mr-1" />
                Peak: {formatHour(validBestHour)}
              </div>
            )}
          </div>
          {!hasHourData ? (
            <EmptyChart label="Ukończ pierwsze zadania, aby zobaczyć dane" />
          ) : (
            <>
              <div className="flex items-end gap-px" style={{ height: "120px" }}>
                {data.byHour.map((count, h) => (
                  <div
                    key={h}
                    title={`${formatHour(h)}: ${count} kroków`}
                    className="flex-1 rounded-t-sm cursor-default transition-all"
                    style={{
                      height: `${Math.max((count / maxHour) * 100, count > 0 ? 6 : 2)}%`,
                      backgroundColor: h === validBestHour ? "#FF6B6B" : count > 0 ? "#FFE500" : "#e8e8e8",
                      border: "1px solid #00000033",
                      boxShadow: h === validBestHour ? "2px 2px 0px #000" : "none",
                    }}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-2">
                {["0", "6", "12", "18", "23"].map((l) => (
                  <span key={l} className="text-xs font-medium" style={{ color: "#aaa" }}>{l}:00</span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* BAR CHART — ZADANIA PER DZIEŃ */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-black mb-1">Ukończone kroki — ostatnie {days} dni</h2>
              <p className="text-xs font-medium" style={{ color: "#555" }}>
                Aktywnych dni: <strong>{data.activeDays}</strong> z {days}
              </p>
            </div>
            {hasTasks && (
              <div className="nb-badge" style={{ backgroundColor: "#B8FF57", flexShrink: 0 }}>
                {totalDone} total
              </div>
            )}
          </div>
          {!hasTasks ? (
            <EmptyChart label={`Brak ukończonych kroków w ostatnich ${days} dniach`} />
          ) : (
            <>
              <div className="flex items-end gap-px" style={{ height: "120px" }}>
                {dayKeys.map((day, i) => {
                  const count = data.byDay[day] ?? 0;
                  const isToday = i === dayKeys.length - 1;
                  return (
                    <div
                      key={day}
                      title={`${getDayLabel(day)}: ${count} kroków`}
                      className="flex-1 rounded-t-sm cursor-default"
                      style={{
                        height: `${Math.max((count / maxDay) * 100, count > 0 ? 6 : 2)}%`,
                        backgroundColor: isToday && count > 0 ? "#FF6B6B" : count > 0 ? "#B8FF57" : "#e8e8e8",
                        border: isToday ? "1.5px solid #000" : "1px solid #00000033",
                      }}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs font-medium" style={{ color: "#aaa" }}>{getDayLabel(dayKeys[0])}</span>
                <span className="text-xs font-bold" style={{ color: "#000" }}>Dziś</span>
              </div>
            </>
          )}
        </div>

        {/* XP PER DZIEŃ */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-black mb-1">XP zdobyte — ostatnie {days} dni</h2>
              <p className="text-xs font-medium" style={{ color: "#555" }}>
                Łącznie: <strong>{totalXPEarned} XP</strong> (kumulatywnie: {data.totalXP} XP)
              </p>
            </div>
          </div>
          {!hasTasks ? (
            <EmptyChart label={`Brak danych XP w ostatnich ${days} dniach`} />
          ) : (
            <>
              <div className="flex items-end gap-px" style={{ height: "120px" }}>
                {dayKeys.map((day, i) => {
                  const xp = data.xpByDay[day] ?? 0;
                  const isToday = i === dayKeys.length - 1;
                  return (
                    <div
                      key={day}
                      title={`${getDayLabel(day)}: ${xp} XP`}
                      className="flex-1 rounded-t-sm cursor-default"
                      style={{
                        height: `${Math.max((xp / maxXP) * 100, xp > 0 ? 6 : 2)}%`,
                        backgroundColor: isToday && xp > 0 ? "#FF6B6B" : xp > 0 ? "#00D4FF" : "#e8e8e8",
                        border: isToday ? "1.5px solid #000" : "1px solid #00000033",
                      }}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs font-medium" style={{ color: "#aaa" }}>{getDayLabel(dayKeys[0])}</span>
                <span className="text-xs font-bold" style={{ color: "#000" }}>Dziś</span>
              </div>
            </>
          )}
        </div>

        {/* DISTRACTION CHART */}
        {data.totalDistractions > 0 && (() => {
          const typeEntries = Object.entries(data.distractionsByType).sort((a, b) => b[1] - a[1]);
          const maxCount = Math.max(...typeEntries.map(([, v]) => v), 1);
          const dayKeys30 = Object.keys(data.byDay);
          const maxDistDay = Math.max(...dayKeys30.map((d) => data.distractionsByDay[d] ?? 0), 1);
          return (
            <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-black mb-1">Rozproszenia — ostatnie {days} dni</h2>
                  <p className="text-xs font-medium" style={{ color: "#555" }}>Łącznie: <strong>{data.totalDistractions}</strong></p>
                </div>
                <div className="nb-badge" style={{ backgroundColor: "#FFB347", flexShrink: 0 }}>
                  <AlertTriangle size={11} strokeWidth={2.5} className="mr-1" />
                  {data.totalDistractions}x
                </div>
              </div>

              {/* Per day bar chart */}
              <div className="flex items-end gap-px mb-4" style={{ height: "80px" }}>
                {dayKeys30.map((day, i) => {
                  const cnt = data.distractionsByDay[day] ?? 0;
                  const isToday = i === dayKeys30.length - 1;
                  return (
                    <div
                      key={day}
                      title={`${getDayLabel(day)}: ${cnt} rozproszenia`}
                      className="flex-1 rounded-t-sm cursor-default"
                      style={{
                        height: `${Math.max((cnt / maxDistDay) * 100, cnt > 0 ? 6 : 2)}%`,
                        backgroundColor: isToday && cnt > 0 ? "#FF6B6B" : cnt > 0 ? "#FFB347" : "#e8e8e8",
                        border: isToday ? "1.5px solid #000" : "1px solid #00000033",
                      }}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between mb-5">
                <span className="text-xs font-medium" style={{ color: "#aaa" }}>{getDayLabel(dayKeys30[0])}</span>
                <span className="text-xs font-bold" style={{ color: "#000" }}>Dziś</span>
              </div>

              {/* By type */}
              <div className="space-y-2">
                {typeEntries.map(([type, count]) => (
                  <div key={type} className="flex items-center gap-3">
                    <span className="text-xs font-bold w-24 truncate" style={{ color: "#333" }}>{type}</span>
                    <div className="flex-1 rounded-full overflow-hidden" style={{ height: "10px", backgroundColor: "#f0f0f0", border: "1.5px solid #000" }}>
                      <div
                        style={{ width: `${(count / maxCount) * 100}%`, height: "100%", backgroundColor: "#FFB347", transition: "width 0.3s" }}
                      />
                    </div>
                    <span className="text-xs font-black w-6 text-right">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* MOOD HISTORY */}
        {moodEntries.length > 0 && (
          <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black">Historia nastroju</h2>
              {avgMood !== null && (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold" style={{ color: "#555" }}>Śr.</span>
                  <div
                    className="nb-badge"
                    style={{ backgroundColor: MOOD_COLORS[Math.round(avgMood)] ?? "#f0f0f0" }}
                  >
                    {MOOD_LABELS[Math.round(avgMood)]} {MOOD_NAMES[Math.round(avgMood)]}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-2 flex-wrap">
              {moodEntries.map(({ day, mood }) => (
                <div
                  key={day}
                  title={`${getDayLabel(day)}: ${MOOD_NAMES[mood]} ${MOOD_LABELS[mood]}`}
                  className="flex flex-col items-center gap-0.5 cursor-default"
                >
                  <div
                    className="flex items-center justify-center rounded-xl"
                    style={{
                      width: "36px",
                      height: "36px",
                      backgroundColor: MOOD_COLORS[mood],
                      border: "2px solid #000",
                      boxShadow: "2px 2px 0px #000",
                      fontSize: "18px",
                    }}
                  >
                    {MOOD_LABELS[mood]}
                  </div>
                  <span className="font-bold" style={{ fontSize: "9px", color: "#888" }}>
                    {new Date(day).getDate()}/{new Date(day).getMonth() + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
