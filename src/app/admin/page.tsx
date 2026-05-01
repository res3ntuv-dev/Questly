"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Loader2, Users, Zap, CheckCircle2, TrendingUp, Activity, Star, Trash2, Crown } from "lucide-react";

type Overview = {
  totalUsers: number;
  newToday: number;
  newThisWeek: number;
  activeToday: number;
  activeThisMonth: number;
  totalTasksDone: number;
  tasksDoneToday: number;
};

type UserRow = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  totalXP: number;
  streakDays: number;
  tasksCompleted: number;
  lastActive: string | null;
  plan?: string;
};

type ReviewStats = {
  total: number;
  pending: number;
  approved: number;
};

type SignupPoint = { date: string; count: number };

export default function AdminPage() {
  const { status } = useSession();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"createdAt" | "totalXP" | "tasksCompleted">("createdAt");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [signupsChart, setSignupsChart] = useState<SignupPoint[]>([]);

  async function deleteUser(id: string, name: string) {
    if (!confirm(`Na pewno usunąć użytkownika ${name}?\n\nTa operacja jest nieodwracalna!`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        setUsers(prev => prev.filter(u => u.id !== id));
        setOverview(prev => prev ? { ...prev, totalUsers: prev.totalUsers - 1 } : null);
      } else {
        alert("Błąd usuwania użytkownika");
      }
    } catch {
      alert("Błąd połączenia");
    } finally {
      setDeleting(null);
    }
  }

  async function upgradeToPro(id: string) {
    if (!confirm("Nadać użytkownikowi plan PRO?")) return;
    setUpgrading(id);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "PRO", status: "ACTIVE" }),
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => u.id === id ? { ...u, plan: "PRO" } : u));
      } else {
        alert("Błąd aktualizacji");
      }
    } catch {
      alert("Błąd połączenia");
    } finally {
      setUpgrading(null);
    }
  }

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      setError("Nie jesteś zalogowany.");
      return;
    }
    setLoading(true);
    Promise.all([
      fetch("/api/admin/stats").then(async (r) => {
        if (!r.ok) {
          const text = await r.text();
          let msg = "Brak dostępu.";
          try { msg = JSON.parse(text).error ?? msg; } catch {}
          throw new Error(msg);
        }
        return r.json();
      }),
      fetch("/api/admin/reviews").then(r => r.ok ? r.json() : []).catch(() => []),
    ])
      .then(([statsData, reviewsData]) => {
        setOverview(statsData.overview);
        setUsers(statsData.users);
        if (Array.isArray(statsData.signupsChart)) setSignupsChart(statsData.signupsChart);
        const pending = reviewsData.filter((r: {approved: boolean}) => !r.approved).length;
        const approved = reviewsData.filter((r: {approved: boolean}) => r.approved).length;
        setReviewStats({ total: reviewsData.length, pending, approved });
        setLoading(false);
      })
      .catch((e: Error) => { setError(e.message); setLoading(false); });
  }, [status]);

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <Loader2 size={40} className="animate-spin" />
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center py-32">
      <div className="nb-card p-8 text-center">
        <div className="text-4xl mb-3">🚫</div>
        <h1 className="text-2xl font-black mb-2">Brak dostępu</h1>
        <p className="font-medium" style={{ color: "#555" }}>{error}</p>
      </div>
    </div>
  );

  const filtered = users
    .filter((u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === "createdAt") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return b[sort] - a[sort];
    });

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* REVIEW ALERT */}
        {reviewStats && reviewStats.pending > 0 && (
          <a
            href="/admin/reviews"
            className="block nb-card p-4 flex items-center gap-3"
            style={{ backgroundColor: "#FFF8E1", borderColor: "#FFB347" }}
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}>
              <Star size={20} />
            </div>
            <div className="flex-1">
              <p className="font-black text-sm">Masz {reviewStats.pending} oczekując{reviewStats.pending === 1 ? 'ą' : reviewStats.pending < 5 ? 'e' : 'ych'} opini{reviewStats.pending === 1 ? 'ę' : reviewStats.pending < 5 ? 'e' : 'i'} do zatwierdzenia</p>
              <p className="text-xs font-medium" style={{ color: "#555" }}>Kliknij tutaj lub przejdź do zakładki "Opinie" aby zarządzać</p>
            </div>
            <span className="text-2xl">→</span>
          </a>
        )}

        {/* OVERVIEW CARDS */}
        {overview && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Users, label: "Wszyscy użytkownicy", value: overview.totalUsers, color: "#FFE500" },
              { icon: Activity, label: "Aktywni dziś", value: overview.activeToday, color: "#B8FF57" },
              { icon: TrendingUp, label: "Aktywni w miesiącu", value: overview.activeThisMonth, color: "#00D4FF" },
              { icon: CheckCircle2, label: "Zadania ukończone", value: overview.totalTasksDone, color: "#FF6B6B" },
              { icon: Star, label: "Wszystkie opinie", value: reviewStats?.total ?? 0, color: "#FFB347" },
            ].map((s) => (
              <div key={s.label} className="nb-card p-5" style={{ backgroundColor: s.color }}>
                <s.icon size={20} strokeWidth={2.5} className="mb-2" />
                <p className="text-3xl font-black">{s.value}</p>
                <p className="text-xs font-bold mt-1" style={{ color: "#333" }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* SECONDARY STATS */}
        {overview && (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {[
              { label: "Nowi dziś", value: overview.newToday },
              { label: "Nowi w tygodniu", value: overview.newThisWeek },
              { label: "Ukończone dziś", value: overview.tasksDoneToday },
              { label: "Opinie oczekujące", value: reviewStats?.pending ?? 0, highlight: reviewStats && reviewStats.pending > 0 },
              { label: "Opinie zatwierdzone", value: reviewStats?.approved ?? 0 },
              { label: "Łącznie opinii", value: reviewStats?.total ?? 0 },
            ].map((s) => (
              <div
                key={s.label}
                className="nb-card p-4 text-center"
                style={{ backgroundColor: (s as {highlight?: boolean}).highlight ? "#FFF8E1" : "#fff", borderColor: (s as {highlight?: boolean}).highlight ? "#FFB347" : undefined }}
              >
                <p className="text-2xl font-black">{s.value}</p>
                <p className="text-xs font-bold mt-1" style={{ color: (s as {highlight?: boolean}).highlight ? "#FF6B6B" : "#555" }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* SIGNUPS CHART */}
        {signupsChart.length > 0 && <SignupsChart data={signupsChart} />}

        {/* USERS TABLE */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h2 className="text-xl font-black">Użytkownicy ({users.length})</h2>
            <div className="flex gap-2 flex-wrap">
              <input
                type="text"
                placeholder="Szukaj..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="nb-input"
                style={{ width: "180px", padding: "6px 10px", fontSize: "0.85rem" }}
              />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="nb-input"
                style={{ padding: "6px 10px", fontSize: "0.85rem" }}
              >
                <option value="createdAt">Najnowsi</option>
                <option value="totalXP">Najwięcej XP</option>
                <option value="tasksCompleted">Najwięcej zadań</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "2px solid #000" }}>
                  {["Użytkownik", "Email", "Plan", "XP", "Streak", "Zadania", "Ostatnia aktywność", "Dołączył", "Akcje"].map((h) => (
                    <th key={h} className="text-left py-2 pr-4 font-black text-xs" style={{ color: "#555" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} style={{ borderBottom: "1px solid #f0f0f0" }} className="hover:bg-yellow-50">
                    <td className="py-3 pr-4 font-bold">{u.name}</td>
                    <td className="py-3 pr-4 font-medium" style={{ color: "#555", fontSize: "0.8rem" }}>{u.email}</td>
                    <td className="py-3 pr-4">
                      <span
                        className="nb-badge"
                        style={{
                          backgroundColor: u.plan === "PRO" ? "#FFE500" : u.plan === "SUPPORTER" ? "#00D4FF" : "#e0e0e0",
                          fontSize: "0.7rem",
                        }}
                      >
                        {u.plan ?? "FREE"}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="nb-badge" style={{ backgroundColor: "#FFE500", fontSize: "0.75rem" }}>
                        <Zap size={10} /> {u.totalXP}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-bold">{u.streakDays}d 🔥</td>
                    <td className="py-3 pr-4 font-bold">{u.tasksCompleted} ✓</td>
                    <td className="py-3 pr-4 font-medium text-xs" style={{ color: "#888" }}>
                      {u.lastActive
                        ? new Date(u.lastActive).toLocaleDateString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
                        : "—"}
                    </td>
                    <td className="py-3 pr-4 font-medium text-xs" style={{ color: "#888" }}>
                      {new Date(u.createdAt).toLocaleDateString("pl-PL", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => upgradeToPro(u.id)}
                          disabled={upgrading === u.id || u.plan === "PRO"}
                          className="nb-btn"
                          style={{ padding: "4px 8px", fontSize: "0.7rem", backgroundColor: u.plan === "PRO" ? "#B8FF57" : "#FFE500", opacity: u.plan === "PRO" ? 0.6 : 1 }}
                          title={u.plan === "PRO" ? "Już PRO" : "Ustaw PRO"}
                        >
                          {upgrading === u.id ? <Loader2 size={12} className="animate-spin" /> : <Crown size={12} />}
                        </button>
                        <button
                          onClick={() => deleteUser(u.id, u.name)}
                          disabled={deleting === u.id}
                          className="nb-btn nb-btn-ghost"
                          style={{ padding: "4px", color: "#FF6B6B" }}
                          title="Usuń użytkownika"
                        >
                          {deleting === u.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                        </button>
                      </div>

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p className="text-center py-8 font-medium" style={{ color: "#aaa" }}>Brak wyników</p>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

function SignupsChart({ data }: { data: SignupPoint[] }) {
  const W = 600;
  const H = 80;
  const pad = { l: 4, r: 4, t: 8, b: 20 };
  const maxVal = Math.max(...data.map(d => d.count), 1);
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const step = innerW / Math.max(data.length - 1, 1);

  const pts = data.map((d, i) => ({
    x: pad.l + i * step,
    y: pad.t + innerH - (d.count / maxVal) * innerH,
    count: d.count,
    date: d.date,
  }));

  const polyline = pts.map(p => `${p.x},${p.y}`).join(" ");
  const area = `M${pts[0].x},${pad.t + innerH} ` +
    pts.map(p => `L${p.x},${p.y}`).join(" ") +
    ` L${pts[pts.length - 1].x},${pad.t + innerH} Z`;

  const labelStep = Math.ceil(data.length / 6);

  return (
    <div className="nb-card p-5" style={{ backgroundColor: "#fff" }}>
      <h3 className="text-sm font-black mb-3" style={{ color: "#555" }}>Rejestracje — ostatnie 30 dni</h3>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: "80px" }}>
        <defs>
          <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE500" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FFE500" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#sg)" />
        <polyline points={polyline} fill="none" stroke="#000" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => p.count > 0 && (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#FFE500" stroke="#000" strokeWidth="1.5" />
        ))}
        {pts.filter((_, i) => i % labelStep === 0 || i === pts.length - 1).map((p, i) => (
          <text key={i} x={p.x} y={H - 4} textAnchor="middle" fontSize="8" fill="#888" fontFamily="sans-serif">
            {p.date.slice(5)}
          </text>
        ))}
      </svg>
    </div>
  );
}
