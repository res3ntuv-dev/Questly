"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Zap, CheckCircle2, Flame, Sparkles, RefreshCw } from "lucide-react";
import Link from "next/link";

type DayData = { day: string; tasks: number; habits: number };
type TopHabit = { name: string; emoji: string; count: number };

type ReportData = {
  report: string;
  stats: {
    tasksCompleted: number;
    xpEarned: number;
    stepsCompleted: number;
    streakDays: number;
    avgMood: string | null;
    topTag: string | null;
    habitsLogged: number;
  };
  dailyBreakdown: DayData[];
  topHabits: TopHabit[];
};

const MOOD_LABELS: Record<string, string> = {
  "1": "😔 Bardzo źle", "2": "😕 Słabo", "3": "😐 Średnio", "4": "🙂 Dobrze", "5": "😄 Świetnie",
};

export default function WeeklyReportPage() {
  const { status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const CACHE_KEY = "questly_weekly_report";
  const CACHE_TTL = 60 * 60 * 1000; // 1 hour

  async function fetchReport(force = false) {
    if (!force) {
      try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          const { ts, payload } = JSON.parse(cached);
          if (Date.now() - ts < CACHE_TTL) {
            setData(payload);
            setLoading(false);
            return;
          }
        }
      } catch { /* ignore */ }
    }
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/user/weekly-report");
      if (!res.ok) throw new Error();
      const payload = await res.json();
      setData(payload);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), payload })); } catch { /* ignore */ }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (status === "authenticated") fetchReport(); }, [status]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px" }}>
            <ArrowLeft size={18} /> Wróć
          </Link>
          <span className="font-black text-lg">Raport tygodniowy</span>
          <button onClick={() => fetchReport(true)} className="nb-btn nb-btn-ghost" style={{ padding: "6px 10px" }} title="Odśwież">
            <RefreshCw size={16} />
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {loading && (
          <div className="nb-card p-10 text-center" style={{ backgroundColor: "#fff" }}>
            <Loader2 size={32} className="animate-spin mx-auto mb-3" />
            <p className="font-bold" style={{ color: "#555" }}>AI analizuje Twój tydzień…</p>
          </div>
        )}

        {error && !loading && (
          <div className="nb-card p-8 text-center" style={{ backgroundColor: "#FF6B6B" }}>
            <p className="font-black text-lg mb-2">Błąd generowania raportu</p>
            <button onClick={() => fetchReport(true)} className="nb-btn nb-btn-dark">Spróbuj ponownie</button>
          </div>
        )}

        {data && !loading && (
          <>
            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: CheckCircle2, label: "Zadania", value: data.stats.tasksCompleted, color: "#B8FF57" },
                { icon: Zap, label: "XP zdobyte", value: data.stats.xpEarned, color: "#FFE500" },
                { icon: Sparkles, label: "Kroki", value: data.stats.stepsCompleted, color: "#00D4FF" },
                { icon: Flame, label: "Passa", value: `${data.stats.streakDays} dni`, color: "#FF6B6B" },
              ].map((s) => (
                <div key={s.label} className="nb-card p-4 flex items-center gap-3" style={{ backgroundColor: s.color }}>
                  <s.icon size={24} strokeWidth={2.5} />
                  <div>
                    <p className="text-2xl font-black leading-none">{s.value}</p>
                    <p className="text-xs font-bold" style={{ color: "#333" }}>{s.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Extra stats */}
            <div className="flex gap-3 flex-wrap">
              {data.stats.avgMood && (
                <div className="nb-card p-3 flex-1 text-center" style={{ backgroundColor: "#fff", minWidth: "120px" }}>
                  <p className="text-xs font-bold mb-1" style={{ color: "#555" }}>Samopoczucie</p>
                  <p className="font-black">{MOOD_LABELS[Math.round(Number(data.stats.avgMood)).toString()] ?? `${data.stats.avgMood}/5`}</p>
                </div>
              )}
              {data.stats.topTag && (
                <div className="nb-card p-3 flex-1 text-center" style={{ backgroundColor: "#fff", minWidth: "120px" }}>
                  <p className="text-xs font-bold mb-1" style={{ color: "#555" }}>Top kategoria</p>
                  <p className="font-black">#{data.stats.topTag}</p>
                </div>
              )}
              {data.stats.habitsLogged > 0 && (
                <div className="nb-card p-3 flex-1 text-center" style={{ backgroundColor: "#B8FF57", minWidth: "120px" }}>
                  <p className="text-xs font-bold mb-1" style={{ color: "#333" }}>Nawyki w tygodniu</p>
                  <p className="font-black text-xl">{data.stats.habitsLogged}</p>
                </div>
              )}
            </div>

            {/* Daily activity chart */}
            {data.dailyBreakdown?.length > 0 && (
              <div className="nb-card p-5" style={{ backgroundColor: "#fff" }}>
                <p className="font-black text-sm mb-4">Aktywność w ciągu tygodnia</p>
                <div className="flex items-end gap-2 h-24">
                  {data.dailyBreakdown.map((d) => {
                    const maxVal = Math.max(...data.dailyBreakdown.map((x) => x.tasks + x.habits), 1);
                    const total = d.tasks + d.habits;
                    const pct = Math.round((total / maxVal) * 100);
                    return (
                      <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full flex flex-col justify-end" style={{ height: "80px" }}>
                          <div
                            className="w-full rounded-t-sm"
                            style={{
                              height: `${Math.max(pct, 4)}%`,
                              backgroundColor: total > 0 ? "#FFE500" : "#e0e0e0",
                              border: total > 0 ? "2px solid #000" : "1px solid #ccc",
                              transition: "height 0.4s ease",
                            }}
                            title={`${d.tasks} zadań, ${d.habits} nawyków`}
                          />
                        </div>
                        <span className="font-black" style={{ fontSize: "0.65rem", color: "#888" }}>{d.day}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-4 mt-3">
                  <span className="flex items-center gap-1 text-xs font-bold" style={{ color: "#555" }}>
                    <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: "#FFE500", border: "1.5px solid #000" }} /> Zadania + Nawyki
                  </span>
                </div>
              </div>
            )}

            {/* Top habits */}
            {data.topHabits?.length > 0 && (
              <div className="nb-card p-5" style={{ backgroundColor: "#fff" }}>
                <p className="font-black text-sm mb-3">Najlepsze nawyki tego tygodnia</p>
                <div className="flex flex-col gap-2">
                  {data.topHabits.map((h) => (
                    <div key={h.name} className="flex items-center gap-3">
                      <span className="text-xl">{h.emoji}</span>
                      <span className="font-bold text-sm flex-1">{h.name}</span>
                      <div className="flex gap-1">
                        {Array.from({ length: Math.min(h.count, 7) }).map((_, i) => (
                          <span
                            key={i}
                            className="inline-block rounded-full"
                            style={{ width: "10px", height: "10px", backgroundColor: "#B8FF57", border: "1.5px solid #000" }}
                          />
                        ))}
                      </div>
                      <span className="font-black text-xs" style={{ color: "#888" }}>{h.count}×</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Report */}
            <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#FFE500", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}>
                  <Sparkles size={14} />
                </div>
                <span className="font-black">Analiza AI — ostatnie 7 dni</span>
              </div>
              <div
                className="font-medium leading-relaxed whitespace-pre-line"
                style={{ color: "#222", fontSize: "0.95rem" }}
              >
                {data.report}
              </div>
            </div>

            {data.stats.tasksCompleted === 0 && (
              <div className="nb-card p-6 text-center" style={{ backgroundColor: "#b57bee" }}>
                <p className="text-2xl mb-2">💜</p>
                <p className="font-black text-lg mb-1">Ten tydzień był trudny?</p>
                <p className="font-medium" style={{ color: "#1a0030" }}>Każdy ma gorsze tygodnie. Zacznij od jednego małego kroku — to wystarczy.</p>
                <Link href="/app" className="nb-btn nb-btn-dark mt-4 inline-flex">
                  Zacznij teraz
                </Link>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
