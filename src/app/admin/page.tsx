"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Loader2, Users, Zap, CheckCircle2, TrendingUp, Activity, Star, MessageSquare, Shield, Crown, Trash2, Send } from "lucide-react";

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
};

type ReviewStats = {
  total: number;
  pending: number;
  approved: number;
};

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
  const [waitlistCount, setWaitlistCount] = useState<number | null>(null);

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
      if (!res.ok) alert("Błąd aktualizacji");
    } catch {
      alert("Błąd połączenia");
    } finally {
      setUpgrading(null);
    }
  }

  useEffect(() => {
    fetch("/api/pro-waitlist")
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.count !== undefined) setWaitlistCount(d.count); })
      .catch(() => {});
  }, []);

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
        const pending = reviewsData.filter((r: {approved: boolean}) => !r.approved).length;
        const approved = reviewsData.filter((r: {approved: boolean}) => r.approved).length;
        setReviewStats({ total: reviewsData.length, pending, approved });
        setLoading(false);
      })
      .catch((e: Error) => { setError(e.message); setLoading(false); });
  }, [status]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
      <Loader2 size={40} className="animate-spin" />
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="nb-card p-8 text-center">
        <div className="text-4xl mb-3">🚫</div>
        <h1 className="text-2xl font-black mb-2">Brak dostępu</h1>
        <p className="font-medium" style={{ color: "#555" }}>{error}</p>
      </div>
    </div>
  );

  const navItems = [
    { label: "Statystyki", href: "/admin", icon: TrendingUp, active: true },
    { label: "Opinie", href: "/admin/reviews", icon: MessageSquare, active: false, badge: reviewStats?.pending },
    { label: "Feedback", href: "/admin/feedback", icon: Send, active: false },
    { label: "Pro Waitlist", href: "/admin/pro-waitlist", icon: Crown, active: false, badge: waitlistCount },
  ];

  const filtered = users
    .filter((u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === "createdAt") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return b[sort] - a[sort];
    });

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#000" }} className="py-4">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black" style={{ backgroundColor: "#FFE500", border: "2px solid #FFE500" }}>Q</div>
            <span className="font-black text-lg" style={{ color: "#fff" }}>Admin Panel</span>
            <span className="ml-2 px-2 py-0.5 rounded text-xs font-black" style={{ backgroundColor: "#FF6B6B", color: "#fff" }}>
              <Shield size={10} className="inline mr-1" />ADMIN
            </span>
          </div>
          <div className="flex items-center gap-2">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-sm transition-all"
                style={{
                  backgroundColor: item.active ? "#FFE500" : "transparent",
                  color: item.active ? "#000" : "#fff",
                  border: item.active ? "2px solid #FFE500" : "2px solid transparent",
                }}
              >
                <item.icon size={14} />
                {item.label}
                {item.badge && item.badge > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs font-black" style={{ backgroundColor: "#FF6B6B", color: "#fff" }}>
                    {item.badge}
                  </span>
                )}
              </a>
            ))}
            <div style={{ width: "1px", height: "20px", backgroundColor: "#444", margin: "0 8px" }} />
            <a href="/app" className="nb-btn" style={{ backgroundColor: "#FFE500", padding: "6px 14px", fontSize: "0.85rem" }}>
              ← App
            </a>
          </div>
        </div>
      </header>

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
                  {["Użytkownik", "Email", "XP", "Streak", "Zadania", "Ostatnia aktywność", "Dołączył", "Akcje"].map((h) => (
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
                          disabled={upgrading === u.id}
                          className="nb-btn"
                          style={{ padding: "4px 8px", fontSize: "0.7rem", backgroundColor: "#FFE500" }}
                          title="Ustaw PRO"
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
    </div>
  );
}
