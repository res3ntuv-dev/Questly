"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Loader2, Send, CheckCircle2, Clock, Reply, Trash2, User, Mail, Calendar, Filter, ChevronLeft, ChevronRight } from "lucide-react";

type FeedbackItem = {
  id: string;
  text: string;
  name: string; // This contains the email in our workaround
  approved: boolean;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
};

type FeedbackResponse = {
  feedbacks: FeedbackItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export default function AdminFeedbackPage() {
  const { status } = useSession();
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [updating, setUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchFeedbacks = async (page: number = 1, status: string = "all") => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      });
      
      if (status !== "all") {
        params.append("status", status);
      }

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
      setLoading(false);
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchFeedbacks(currentPage, statusFilter);
    }
  }, [status, currentPage, statusFilter]);

  const updateStatus = async (id: string, newStatus: "new" | "read" | "replied") => {
    setUpdating(id);
    try {
      const response = await fetch("/api/admin/feedback", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });

      if (!response.ok) throw new Error("Failed to update status");

      setFeedbacks(prev => 
        prev.map(f => f.id === id ? { ...f, approved: newStatus === "replied" } : f)
      );
    } catch (error) {
      console.error("Error updating feedback:", error);
      alert("Błąd podczas aktualizacji statusu");
    } finally {
      setUpdating(null);
    }
  };

  const deleteFeedback = async (id: string) => {
    if (!confirm("Na pewno usunąć ten feedback?")) return;
    
    setDeleting(id);
    try {
      const response = await fetch(`/api/admin/feedback?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete feedback");

      setFeedbacks(prev => prev.filter(f => f.id !== id));
      setTotal(prev => prev - 1);
    } catch (error) {
      console.error("Error deleting feedback:", error);
      alert("Błąd podczas usuwania feedbacku");
    } finally {
      setDeleting(null);
    }
  };

  const getStatusColor = (approved: boolean) => {
    return approved 
      ? { bg: "#B8FF57", color: "#000" }  // replied
      : { bg: "#FFE500", color: "#000" }; // new
  };

  const getStatusIcon = (approved: boolean) => {
    return approved ? <Reply size={14} /> : <Clock size={14} />;
  };

  const getStatusText = (approved: boolean) => {
    return approved ? "Odpowiedziany" : "Nowy";
  };

  if (loading && currentPage === 1) return (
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

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#000" }} className="py-4">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black" style={{ backgroundColor: "#FFE500", border: "2px solid #FFE500" }}>Q</div>
            <span className="font-black text-lg" style={{ color: "#fff" }}>Admin Panel - Feedback</span>
          </div>
          <div className="flex items-center gap-2">
            <a href="/admin" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-sm transition-all" style={{ backgroundColor: "transparent", color: "#fff", border: "2px solid transparent" }}>
              ← Powrót
            </a>
            <a href="/app" className="nb-btn" style={{ backgroundColor: "#FFE500", padding: "6px 14px", fontSize: "0.85rem" }}>
              App
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="nb-card p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter size={16} />
              <span className="font-bold">Status:</span>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 border-2 border-black rounded-lg font-medium"
            >
              <option value="all">Wszystkie ({total})</option>
              <option value="new">Nowe</option>
              <option value="replied">Odpowiedziane</option>
            </select>
          </div>
          <div className="font-medium" style={{ color: "#666" }}>
            Łącznie: {total} feedbacków
          </div>
        </div>

        {/* Feedback List */}
        <div className="space-y-4">
          {feedbacks.map((feedback) => {
            const statusColors = getStatusColor(feedback.approved);
            
            return (
              <div key={feedback.id} className="nb-card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black"
                      style={{ backgroundColor: statusColors.bg, color: statusColors.color }}
                    >
                      {getStatusIcon(feedback.approved)}
                      {getStatusText(feedback.approved)}
                    </div>
                    <div className="flex items-center gap-1 text-sm" style={{ color: "#666" }}>
                      <Calendar size={14} />
                      {new Date(feedback.createdAt).toLocaleDateString("pl-PL")} {new Date(feedback.createdAt).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {!feedback.approved && (
                      <button
                        onClick={() => updateStatus(feedback.id, "replied")}
                        disabled={updating === feedback.id}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                        style={{ backgroundColor: "#B8FF57", border: "2px solid #000", opacity: updating === feedback.id ? 0.6 : 1 }}
                      >
                        <Reply size={12} />
                        {updating === feedback.id ? "Aktualizowanie..." : "Oznacz jako odpowiedziany"}
                      </button>
                    )}
                    <button
                      onClick={() => deleteFeedback(feedback.id)}
                      disabled={deleting === feedback.id}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                      style={{ backgroundColor: "#FF6B6B", color: "#fff", border: "2px solid #000", opacity: deleting === feedback.id ? 0.6 : 1 }}
                    >
                      <Trash2 size={12} />
                      {deleting === feedback.id ? "Usuwanie..." : "Usuń"}
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="font-medium leading-relaxed" style={{ whiteSpace: "pre-wrap" }}>
                    {feedback.text}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-sm" style={{ color: "#666" }}>
                  <div className="flex items-center gap-1">
                    <Mail size={14} />
                    <span>{feedback.name}</span>
                  </div>
                  {feedback.user && (
                    <div className="flex items-center gap-1">
                      <User size={14} />
                      <span>{feedback.user.name || feedback.user.email}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {feedbacks.length === 0 && !loading && (
            <div className="nb-card p-12 text-center">
              <Send size={48} className="mx-auto mb-4" style={{ color: "#ccc" }} />
              <h3 className="text-xl font-black mb-2">Brak feedbacków</h3>
              <p className="font-medium" style={{ color: "#666" }}>
                {statusFilter === "all" ? "Nikt jeszcze nie wysłał feedbacku." : `Brak feedbacków ze statusem "${statusFilter}".`}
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
              className="flex items-center gap-1 px-3 py-2 rounded-lg font-bold border-2 border-black transition-all"
              style={{ 
                backgroundColor: currentPage === 1 ? "#f3f4f6" : "#FFE500", 
                opacity: currentPage === 1 || loading ? 0.5 : 1 
              }}
            >
              <ChevronLeft size={16} />
              Poprzednia
            </button>
            
            <span className="px-4 py-2 font-bold">
              Strona {currentPage} z {totalPages}
            </span>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages || loading}
              className="flex items-center gap-1 px-3 py-2 rounded-lg font-bold border-2 border-black transition-all"
              style={{ 
                backgroundColor: currentPage === totalPages ? "#f3f4f6" : "#FFE500", 
                opacity: currentPage === totalPages || loading ? 0.5 : 1 
              }}
            >
              Następna
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
