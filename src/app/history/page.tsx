"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2, Zap, CheckCircle2, ChevronLeft, ChevronRight, ArrowLeft, Search, X, Download } from "lucide-react";
import Link from "next/link";

type HistoryTask = {
  id: string;
  title: string;
  priority: string;
  xpValue: number;
  createdAt: string;
  updatedAt: string;
  _count: { subtasks: number };
};

const PRIORITY_COLORS: Record<string, string> = { LOW: "#e0e0e0", NORMAL: "#FFE500", HIGH: "#FFB347", URGENT: "#FF6B6B" };
const PRIORITY_LABELS: Record<string, string> = { LOW: "Niski", NORMAL: "Normalny", HIGH: "Wysoki", URGENT: "Pilny" };

export default function HistoryPage() {
  const { status } = useSession();
  const router = useRouter();

  const [tasks, setTasks] = useState<HistoryTask[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sort, setSort] = useState("date_desc");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchHistory = useCallback(async () => {
    if (status !== "authenticated") return;
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (priority) params.set("priority", priority);
    if (search.trim()) params.set("search", search.trim());
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    if (sort) params.set("sort", sort);
    const res = await fetch(`/api/user/history?${params}`);
    const data = await res.json();
    setTasks(data.tasks ?? []);
    setTotal(data.total ?? 0);
    setPages(data.pages ?? 1);
    setLoading(false);
  }, [status, page, priority, search, dateFrom, dateTo, sort]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const totalXP = tasks.reduce((s, t) => s + t.xpValue, 0);

  const [exportingAll, setExportingAll] = useState(false);

  async function exportAllCSV() {
    setExportingAll(true);
    const params = new URLSearchParams({ page: "1", limit: "9999" });
    if (priority) params.set("priority", priority);
    if (search.trim()) params.set("search", search.trim());
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    if (sort) params.set("sort", sort);
    const res = await fetch(`/api/user/history?${params}`);
    const data = await res.json();
    const allTasks: HistoryTask[] = data.tasks ?? [];
    const header = ["Tytuł", "Priorytet", "XP", "Kroki", "Ukończono"].join(",");
    const rows = allTasks.map((t) =>
      [
        `"${t.title.replace(/"/g, '""')}"`,
        PRIORITY_LABELS[t.priority] ?? t.priority,
        t.xpValue,
        t._count.subtasks,
        new Date(t.updatedAt).toLocaleDateString("pl-PL"),
      ].join(",")
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `questly-historia-pelna-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExportingAll(false);
  }

  function exportCSV() {
    const header = ["Tytuł", "Priorytet", "XP", "Kroki", "Ukończono"].join(",");
    const rows = tasks.map((t) =>
      [
        `"${t.title.replace(/"/g, '""')}"`,
        PRIORITY_LABELS[t.priority] ?? t.priority,
        t.xpValue,
        t._count.subtasks,
        new Date(t.updatedAt).toLocaleDateString("pl-PL"),
      ].join(",")
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `questly-historia-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#fff" }} className="sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 10px" }}>
            <ArrowLeft size={18} />
          </Link>
          <h1 className="font-black text-xl flex-1">Archiwum zadań</h1>
          {total > 0 && (
            <span className="nb-badge" style={{ backgroundColor: "#B8FF57" }}>
              {total} zadań
            </span>
          )}
          {tasks.length > 0 && (
            <button
              onClick={exportCSV}
              className="nb-btn nb-btn-ghost"
              style={{ padding: "6px 10px", fontSize: "0.8rem" }}
              title="Eksportuj bieżącą stronę do CSV"
            >
              <Download size={15} /> CSV (strona)
            </button>
          )}
          {total > 0 && (
            <button
              onClick={exportAllCSV}
              disabled={exportingAll}
              className="nb-btn nb-btn-ghost"
              style={{ padding: "6px 10px", fontSize: "0.8rem", color: "#B8FF57", border: "2px solid #000" }}
              title="Eksportuj całą historię do CSV"
            >
              {exportingAll ? <Loader2 size={14} className="animate-spin" /> : <Download size={15} />} CSV (wszystko)
            </button>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#aaa" }} />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Szukaj po nazwie..."
            className="nb-input"
            style={{ paddingLeft: "36px", paddingRight: search ? "36px" : undefined }}
          />
          {search && (
            <button
              onClick={() => { setSearch(""); setPage(1); }}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ background: "none", border: "none", cursor: "pointer", color: "#aaa" }}
              aria-label="Wyczyść wyszukiwanie"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Date range */}
        <div className="flex gap-2 items-center flex-wrap">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
            className="nb-input"
            style={{ width: "auto", fontSize: "0.85rem" }}
            title="Od daty"
          />
          <span className="font-bold text-sm" style={{ color: "#555" }}>—</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
            className="nb-input"
            style={{ width: "auto", fontSize: "0.85rem" }}
            title="Do daty"
          />
          {(dateFrom || dateTo) && (
            <button
              onClick={() => { setDateFrom(""); setDateTo(""); setPage(1); }}
              className="nb-btn nb-btn-ghost"
              style={{ padding: "6px 10px", fontSize: "0.8rem" }}
            >
              <X size={14} /> Reset
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="flex gap-2 flex-wrap items-center">
          <span className="text-xs font-black" style={{ color: "#888" }}>SORTUJ:</span>
          {[
            ["date_desc", "Najnowsze"],
            ["date_asc", "Najstarsze"],
            ["xp_desc", "XP ↓"],
            ["xp_asc", "XP ↑"],
          ].map(([val, label]) => (
            <button
              key={val}
              onClick={() => { setSort(val); setPage(1); }}
              className="nb-btn"
              style={{
                padding: "5px 12px",
                fontSize: "0.8rem",
                backgroundColor: sort === val ? "#000" : "#fff",
                color: sort === val ? "#FFE500" : "#000",
                fontWeight: sort === val ? 900 : 600,
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Priority filters */}
        <div className="flex gap-2 flex-wrap">
          {[
            ["", "Wszystkie"],
            ["LOW", "Niski"],
            ["NORMAL", "Normalny"],
            ["HIGH", "Wysoki"],
            ["URGENT", "Pilny"]
          ].map(([val, label]) => (
            <button
              key={val}
              onClick={() => { setPriority(val); setPage(1); }}
              className="nb-btn"
              style={{
                padding: "6px 14px",
                fontSize: "0.85rem",
                backgroundColor: priority === val ? "#000" : "#fff",
                color: priority === val ? "#FFE500" : "#000",
                fontWeight: priority === val ? 900 : 600,
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Summary */}
        {!loading && tasks.length > 0 && (
          <div className="flex gap-3">
            <div className="nb-card px-4 py-2 flex items-center gap-2" style={{ backgroundColor: "#FFE500" }}>
              <CheckCircle2 size={15} strokeWidth={2.5} />
              <span className="font-black text-sm">{tasks.length} na tej stronie</span>
            </div>
            <div className="nb-card px-4 py-2 flex items-center gap-2" style={{ backgroundColor: "#B8FF57" }}>
              <Zap size={15} strokeWidth={2.5} />
              <span className="font-black text-sm">{totalXP} XP</span>
            </div>
          </div>
        )}

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={36} className="animate-spin" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="nb-card p-10 text-center" style={{ backgroundColor: "#fff" }}>
            <div className="text-4xl mb-3">📭</div>
            <h2 className="text-xl font-black mb-2">Brak ukończonych zadań</h2>
            <p className="font-medium" style={{ color: "#555" }}>Wróć tutaj po skończeniu pierwszego zadania!</p>
            <Link href="/app" className="nb-btn nb-btn-primary mt-4 inline-flex">
              Wróć do app
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((t) => (
              <div
                key={t.id}
                className="nb-card p-4"
                style={{ backgroundColor: "#fff" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span
                        className="nb-badge"
                        style={{ backgroundColor: PRIORITY_COLORS[t.priority] ?? "#e0e0e0", fontSize: "0.7rem" }}
                      >
                        {PRIORITY_LABELS[t.priority] ?? t.priority}
                      </span>
                      {t._count.subtasks > 0 && (
                        <span className="text-xs font-medium" style={{ color: "#888" }}>
                          {t._count.subtasks} kroków
                        </span>
                      )}
                    </div>
                    <p className="font-black leading-snug">{t.title}</p>
                    <p className="text-xs font-medium mt-1" style={{ color: "#aaa" }}>
                      Ukończono {new Date(t.updatedAt).toLocaleDateString("pl-PL", {
                        day: "numeric", month: "long", year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="nb-badge shrink-0" style={{ backgroundColor: "#FFE500" }}>
                    <Zap size={12} /> +{t.xpValue} XP
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="nb-btn nb-btn-ghost"
              style={{ padding: "8px 14px" }}
            >
              <ChevronLeft size={18} />
            </button>
            <span className="font-black">
              {page} / {pages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page === pages}
              className="nb-btn nb-btn-ghost"
              style={{ padding: "8px 14px" }}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
