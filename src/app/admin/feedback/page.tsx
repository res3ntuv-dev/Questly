"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  Loader2, Send, Clock, Reply, Trash2, User, Mail, Calendar,
  Filter, ChevronLeft, ChevronRight, Search, Download, Eye, CheckCircle2,
} from "lucide-react";

type FeedbackItem = {
  id: string;
  content: string;
  email: string;
  status: "new" | "read" | "replied";
  createdAt: string;
  user?: { id: string; name: string; email: string } | null;
};

type FeedbackResponse = {
  feedbacks: FeedbackItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const STATUS_CONFIG = {
  new: { label: "Nowy", bg: "#FF6B6B", color: "#fff", icon: <Clock size={12} /> },
  read: { label: "Przeczytany", bg: "#FFE500", color: "#000", icon: <Eye size={12} /> },
  replied: { label: "Odpowiedziany", bg: "#B8FF57", color: "#000", icon: <Reply size={12} /> },
};

export default function AdminFeedbackPage() {
  const { status } = useSession();
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [updating, setUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const fetchFeedbacks = useCallback(async (page: number, statusF: string, searchQ: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: "20" });
      if (statusF !== "all") params.append("status", statusF);
      if (searchQ) params.append("search", searchQ);

      const response = await fetch(`/api/admin/feedback?${params}`);
      if (!response.ok) {
        const text = await response.text();
        let msg = "Brak dostępu.";
        try { msg = JSON.parse(text).error ?? msg; } catch {}
        throw new Error(msg);
      }
      const data: FeedbackResponse = await response.json();
      setFeedbacks(data.feedbacks);
      setTotal(data.total);
      setCurrentPage(data.page);
      setTotalPages(data.totalPages);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Błąd");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      fetchFeedbacks(currentPage, statusFilter, search);
    }
  }, [status, currentPage, statusFilter, search, fetchFeedbacks]);

  const updateStatus = async (id: string, newStatus: "new" | "read" | "replied") => {
    setUpdating(id);
    try {
      const response = await fetch("/api/admin/feedback", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!response.ok) throw new Error("Failed");
      setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, status: newStatus } : f));
    } catch {
      alert("Błąd podczas aktualizacji statusu");
    } finally {
      setUpdating(null);
    }
  };

  const sendReply = async (id: string) => {
    if (!replyText.trim()) return;
    setSendingReply(true);
    try {
      const response = await fetch("/api/admin/feedback", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "replied", replyText: replyText.trim() }),
      });
      if (!response.ok) throw new Error("Failed");
      setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, status: "replied" } : f));
      setReplyingTo(null);
      setReplyText("");
    } catch {
      alert("Błąd podczas wysyłania odpowiedzi");
    } finally {
      setSendingReply(false);
    }
  };

  const deleteFeedback = async (id: string) => {
    if (!confirm("Na pewno usunąć ten feedback?")) return;
    setDeleting(id);
    try {
      const response = await fetch(`/api/admin/feedback?id=${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed");
      setFeedbacks(prev => prev.filter(f => f.id !== id));
      setTotal(prev => prev - 1);
    } catch {
      alert("Błąd podczas usuwania feedbacku");
    } finally {
      setDeleting(null);
    }
  };

  const exportCSV = () => {
    if (!feedbacks.length) return;
    const rows = [
      ["ID", "Email", "Treść", "Status", "Data", "User ID"],
      ...feedbacks.map(f => [
        f.id,
        f.email,
        `"${f.content.replace(/"/g, '""')}"`,
        f.status,
        new Date(f.createdAt).toLocaleString("pl-PL"),
        f.user?.id ?? "",
      ]),
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `feedback-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading && currentPage === 1 && !feedbacks.length) return (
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

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Filters + Actions */}
        <div className="nb-card p-4 mb-6 flex flex-wrap items-center gap-3 justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter size={16} />
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                className="px-3 py-1.5 border-2 border-black rounded-lg font-medium text-sm"
              >
                <option value="all">Wszystkie ({total})</option>
                <option value="new">Nowe</option>
                <option value="read">Przeczytane</option>
                <option value="replied">Odpowiedziane</option>
              </select>
            </div>
            <div className="flex items-center gap-1 border-2 border-black rounded-lg px-2 py-1.5 bg-white">
              <Search size={14} style={{ color: "#888" }} />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") { setSearch(searchInput); setCurrentPage(1); }
                }}
                placeholder="Szukaj treści lub emailu…"
                className="outline-none text-sm font-medium bg-transparent"
                style={{ width: "200px" }}
              />
              {searchInput && (
                <button onClick={() => { setSearchInput(""); setSearch(""); setCurrentPage(1); }} className="text-xs font-bold ml-1" style={{ color: "#FF6B6B" }}>✕</button>
              )}
            </div>
            {searchInput !== search && (
              <button
                onClick={() => { setSearch(searchInput); setCurrentPage(1); }}
                className="nb-btn"
                style={{ padding: "6px 12px", fontSize: "0.8rem", backgroundColor: "#FFE500" }}
              >
                Szukaj
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm" style={{ color: "#666" }}>Łącznie: {total}</span>
            <button
              onClick={exportCSV}
              className="nb-btn"
              style={{ padding: "6px 12px", fontSize: "0.8rem", backgroundColor: "#00D4FF" }}
            >
              <Download size={14} className="mr-1" />
              Eksport CSV
            </button>
          </div>
        </div>

        {/* Feedback List */}
        <div className="space-y-4">
          {loading && <div className="text-center py-4"><Loader2 size={24} className="animate-spin inline" /></div>}
          {feedbacks.map((feedback) => {
            const cfg = STATUS_CONFIG[feedback.status] ?? STATUS_CONFIG.new;
            const isReplying = replyingTo === feedback.id;

            return (
              <div
                key={feedback.id}
                className="nb-card p-5"
                style={{ backgroundColor: feedback.status === "new" ? "#fff8f0" : "#fff" }}
              >
                {/* Top row */}
                <div className="flex items-start justify-between mb-3 gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black"
                      style={{ backgroundColor: cfg.bg, color: cfg.color }}
                    >
                      {cfg.icon}
                      {cfg.label}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-medium" style={{ color: "#888" }}>
                      <Calendar size={12} />
                      {new Date(feedback.createdAt).toLocaleDateString("pl-PL", { day: "numeric", month: "short", year: "numeric" })}
                      {" "}
                      {new Date(feedback.createdAt).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {feedback.status === "new" && (
                      <button
                        onClick={() => updateStatus(feedback.id, "read")}
                        disabled={updating === feedback.id}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold"
                        style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}
                        title="Oznacz jako przeczytany"
                      >
                        <Eye size={12} /> Przeczytaj
                      </button>
                    )}
                    {feedback.status !== "replied" && (
                      <button
                        onClick={() => { setReplyingTo(isReplying ? null : feedback.id); setReplyText(""); }}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold"
                        style={{ backgroundColor: "#B8FF57", border: "2px solid #000" }}
                      >
                        <Reply size={12} /> Odpowiedz
                      </button>
                    )}
                    {feedback.status === "replied" && (
                      <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold" style={{ backgroundColor: "#B8FF57", border: "2px solid #000" }}>
                        <CheckCircle2 size={12} /> Odpowiedziany
                      </span>
                    )}
                    <button
                      onClick={() => deleteFeedback(feedback.id)}
                      disabled={deleting === feedback.id}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold"
                      style={{ backgroundColor: "#FF6B6B", color: "#fff", border: "2px solid #000" }}
                    >
                      {deleting === feedback.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                      Usuń
                    </button>
                  </div>
                </div>

                {/* Content */}
                <p className="font-medium leading-relaxed mb-3 text-sm" style={{ whiteSpace: "pre-wrap" }}>
                  {feedback.content}
                </p>

                {/* Meta */}
                <div className="flex items-center gap-4 text-xs flex-wrap" style={{ color: "#888" }}>
                  <span className="flex items-center gap-1">
                    <Mail size={12} />
                    {feedback.email}
                  </span>
                  {feedback.user && (
                    <span className="flex items-center gap-1">
                      <User size={12} />
                      {feedback.user.name || feedback.user.email}
                      {" "}
                      <span style={{ color: "#bbb" }}>#{feedback.user.id.slice(0, 8)}</span>
                    </span>
                  )}
                </div>

                {/* Quick Reply Form */}
                {isReplying && (
                  <div className="mt-4 border-t-2 border-black pt-4">
                    <label className="text-xs font-black block mb-2">Odpowiedź (zostanie wysłana emailem do {feedback.email}):</label>
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      rows={4}
                      placeholder="Napisz odpowiedź…"
                      className="nb-input w-full text-sm"
                      style={{ resize: "vertical" }}
                    />
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => sendReply(feedback.id)}
                        disabled={sendingReply || !replyText.trim()}
                        className="nb-btn"
                        style={{ padding: "8px 16px", fontSize: "0.8rem", backgroundColor: "#B8FF57" }}
                      >
                        {sendingReply ? <Loader2 size={14} className="animate-spin mr-1" /> : <Send size={14} className="mr-1" />}
                        {sendingReply ? "Wysyłanie…" : "Wyślij odpowiedź"}
                      </button>
                      <button
                        onClick={() => { setReplyingTo(null); setReplyText(""); }}
                        className="nb-btn nb-btn-ghost"
                        style={{ padding: "8px 12px", fontSize: "0.8rem" }}
                      >
                        Anuluj
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {feedbacks.length === 0 && !loading && (
            <div className="nb-card p-12 text-center">
              <Send size={48} className="mx-auto mb-4" style={{ color: "#ccc" }} />
              <h3 className="text-xl font-black mb-2">Brak feedbacków</h3>
              <p className="font-medium text-sm" style={{ color: "#666" }}>
                {statusFilter !== "all"
                  ? `Brak feedbacków ze statusem "${statusFilter}".`
                  : search
                  ? `Brak wyników dla "${search}".`
                  : "Nikt jeszcze nie wysłał feedbacku."}
              </p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1 || loading}
              className="flex items-center gap-1 px-3 py-2 rounded-lg font-bold border-2 border-black"
              style={{ backgroundColor: currentPage === 1 ? "#f3f4f6" : "#FFE500", opacity: currentPage === 1 || loading ? 0.5 : 1 }}
            >
              <ChevronLeft size={16} />Poprzednia
            </button>
            <span className="px-4 py-2 font-bold text-sm">Strona {currentPage} z {totalPages}</span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages || loading}
              className="flex items-center gap-1 px-3 py-2 rounded-lg font-bold border-2 border-black"
              style={{ backgroundColor: currentPage === totalPages ? "#f3f4f6" : "#FFE500", opacity: currentPage === totalPages || loading ? 0.5 : 1 }}
            >
              Następna<ChevronRight size={16} />
            </button>
          </div>
        )}
      </main>
    </>
  );
}
