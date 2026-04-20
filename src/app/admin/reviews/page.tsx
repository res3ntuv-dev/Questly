"use client";

import { useEffect, useState } from "react";
import { Check, Trash2, X, TrendingUp, MessageSquare, Shield, Star, AlertCircle, CheckCircle2, Crown } from "lucide-react";

type Review = {
  id: string;
  name: string;
  age: string | null;
  tag: string | null;
  text: string;
  stars: number;
  approved: boolean;
  createdAt: string;
  user?: { email: string } | null;
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");

  async function load() {
    const res = await fetch("/api/admin/reviews");
    if (res.ok) setReviews(await res.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function approve(id: string, approved: boolean) {
    await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approved }),
    });
    setReviews((prev) => prev.map((r) => r.id === id ? { ...r, approved } : r));
  }

  async function remove(id: string) {
    if (!confirm("Na pewno usunąć tę opinię?")) return;
    await fetch("/api/admin/reviews", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setReviews((prev) => prev.filter((r) => r.id !== id));
  }

  const [waitlistCount, setWaitlistCount] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/pro-waitlist")
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.count !== undefined) setWaitlistCount(d.count); })
      .catch(() => {});
  }, []);

  const navItems = [
    { label: "Statystyki", href: "/admin", icon: TrendingUp, active: false },
    { label: "Opinie", href: "/admin/reviews", icon: MessageSquare, active: true, badge: reviews.filter(r => !r.approved).length },
    { label: "Pro Waitlist", href: "/admin/pro-waitlist", icon: Crown, active: false, badge: waitlistCount },
  ];

  const pending = reviews.filter((r) => !r.approved);
  const approved = reviews.filter((r) => r.approved);

  const filteredReviews = filter === "all" ? reviews : filter === "pending" ? pending : approved;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="flex items-center gap-2 font-bold" style={{ color: "#555" }}>
        <span className="animate-pulse">Ładowanie opinii…</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      {/* Header */}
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

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="nb-card p-4 text-center" style={{ backgroundColor: "#FFB347" }}>
            <Star size={20} className="mx-auto mb-2" />
            <p className="text-2xl font-black">{reviews.length}</p>
            <p className="text-xs font-bold">Wszystkie opinie</p>
          </div>
          <div className="nb-card p-4 text-center" style={{ backgroundColor: pending.length > 0 ? "#FF6B6B" : "#e0e0e0" }}>
            <AlertCircle size={20} className="mx-auto mb-2" />
            <p className="text-2xl font-black">{pending.length}</p>
            <p className="text-xs font-bold">Oczekujące</p>
          </div>
          <div className="nb-card p-4 text-center" style={{ backgroundColor: "#B8FF57" }}>
            <CheckCircle2 size={20} className="mx-auto mb-2" />
            <p className="text-2xl font-black">{approved.length}</p>
            <p className="text-xs font-bold">Zatwierdzone</p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { key: "all", label: "Wszystkie", count: reviews.length },
            { key: "pending", label: "Oczekujące", count: pending.length, highlight: true },
            { key: "approved", label: "Zatwierdzone", count: approved.length },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as typeof filter)}
              className="px-4 py-2 rounded-lg font-bold text-sm transition-all"
              style={{
                backgroundColor: filter === tab.key ? (tab.highlight ? "#FF6B6B" : "#000") : "#fff",
                color: filter === tab.key ? "#fff" : "#000",
                border: "2px solid #000",
                boxShadow: filter === tab.key ? "2px 2px 0 #000" : "none",
              }}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Pending Alert */}
        {pending.length > 0 && filter !== "approved" && (
          <div className="nb-card p-4 mb-6 flex items-center gap-3" style={{ backgroundColor: "#FFF8E1", borderColor: "#FFB347" }}>
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}>
              <AlertCircle size={20} />
            </div>
            <div>
              <p className="font-black">{pending.length} oczekując{pending.length === 1 ? 'a' : pending.length < 5 ? 'e' : 'ych'} opini{pending.length === 1 ? '' : 'i'} do zatwierdzenia</p>
              <p className="text-xs font-medium" style={{ color: "#555" }}>Zatwierdzone opinie pojawią się na stronie głównej</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredReviews.length === 0 && (
          <div className="nb-card p-12 text-center" style={{ backgroundColor: "#fff" }}>
            <div className="text-5xl mb-4">📝</div>
            <p className="font-black text-lg mb-2">
              {filter === "pending" ? "Brak oczekujących opinii" : filter === "approved" ? "Brak zatwierdzonych opinii" : "Brak opinii"}
            </p>
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {filter === "pending" ? "Wszystkie opinie zostały zatwierdzone!" : "Użytkownicy jeszcze nie dodali opinii."}
            </p>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-3">
          {filteredReviews.map((r) => <ReviewCard key={r.id} review={r} onApprove={approve} onDelete={remove} />)}
        </div>
      </main>
    </div>
  );
}

function ReviewCard({ review: r, onApprove, onDelete }: { review: Review; onApprove: (id: string, v: boolean) => void; onDelete: (id: string) => void }) {
  return (
    <div className="nb-card p-4" style={{ backgroundColor: r.approved ? "#fff" : "#fff8e1" }}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-black">{r.name}{r.age ? `, ${r.age}` : ""}</span>
            {r.tag && <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ backgroundColor: "#FFE500", border: "1px solid #000" }}>{r.tag}</span>}
            <span>{"⭐".repeat(r.stars)}</span>
          </div>
          <p className="text-sm" style={{ color: "#333" }}>{r.text}</p>
          {r.user?.email && <p className="text-xs mt-1" style={{ color: "#aaa" }}>{r.user.email}</p>}
        </div>
        <div className="flex gap-1 flex-shrink-0">
          {r.approved ? (
            <button onClick={() => onApprove(r.id, false)} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }} title="Cofnij zatwierdzenie">
              <X size={16} />
            </button>
          ) : (
            <button onClick={() => onApprove(r.id, true)} className="nb-btn" style={{ padding: "6px", backgroundColor: "#B8FF57", border: "2px solid #000" }} title="Zatwierdź">
              <Check size={16} />
            </button>
          )}
          <button onClick={() => onDelete(r.id)} className="nb-btn nb-btn-ghost" style={{ padding: "6px", color: "#FF6B6B" }} title="Usuń">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
