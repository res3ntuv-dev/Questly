"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Loader2, Users, Zap, CheckCircle2, TrendingUp, Activity } from "lucide-react";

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

export default function AdminPage() {
  const { status } = useSession();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"createdAt" | "totalXP" | "tasksCompleted">("createdAt");

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      setError("Nie jesteś zalogowany.");
      return;
    }
    setLoading(true);
    fetch("/api/admin/stats")
      .then(async (r) => {
        if (!r.ok) {
          const text = await r.text();
          let msg = "Brak dostępu.";
          try { msg = JSON.parse(text).error ?? msg; } catch {}
          throw new Error(msg);
        }
        return r.json();
      })
      .then((d) => { setOverview(d.overview); setUsers(d.users); setLoading(false); })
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
          </div>
          <a href="/app" className="nb-btn" style={{ backgroundColor: "#FFE500", padding: "6px 14px", fontSize: "0.85rem" }}>
            ← App
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* OVERVIEW CARDS */}
        {overview && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Users, label: "Wszyscy użytkownicy", value: overview.totalUsers, color: "#FFE500" },
              { icon: Activity, label: "Aktywni dziś", value: overview.activeToday, color: "#B8FF57" },
              { icon: TrendingUp, label: "Aktywni w miesiącu", value: overview.activeThisMonth, color: "#00D4FF" },
              { icon: CheckCircle2, label: "Zadania ukończone", value: overview.totalTasksDone, color: "#FF6B6B" },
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
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Nowi dziś", value: overview.newToday },
              { label: "Nowi w tygodniu", value: overview.newThisWeek },
              { label: "Ukończone dziś", value: overview.tasksDoneToday },
            ].map((s) => (
              <div key={s.label} className="nb-card p-4 text-center" style={{ backgroundColor: "#fff" }}>
                <p className="text-2xl font-black">{s.value}</p>
                <p className="text-xs font-bold mt-1" style={{ color: "#555" }}>{s.label}</p>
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
                  {["Użytkownik", "Email", "XP", "Streak", "Zadania", "Ostatnia aktywność", "Dołączył"].map((h) => (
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
                    <td className="py-3 font-medium text-xs" style={{ color: "#888" }}>
                      {new Date(u.createdAt).toLocaleDateString("pl-PL", { day: "numeric", month: "short", year: "numeric" })}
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
