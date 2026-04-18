"use client";

import { useEffect, useState } from "react";
import { Check, Trash2, X } from "lucide-react";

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
    await fetch("/api/admin/reviews", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setReviews((prev) => prev.filter((r) => r.id !== id));
  }

  if (loading) return <div className="p-8">Ładowanie…</div>;

  const pending = reviews.filter((r) => !r.approved);
  const approved = reviews.filter((r) => r.approved);

  return (
    <div className="max-w-3xl mx-auto p-8" style={{ backgroundColor: "#FFFEF0", minHeight: "100vh" }}>
      <h1 className="text-2xl font-black mb-6">Panel opinii</h1>

      {pending.length > 0 && (
        <>
          <h2 className="text-lg font-black mb-3" style={{ color: "#FF6B6B" }}>Oczekujące ({pending.length})</h2>
          <div className="space-y-3 mb-8">
            {pending.map((r) => <ReviewCard key={r.id} review={r} onApprove={approve} onDelete={remove} />)}
          </div>
        </>
      )}

      <h2 className="text-lg font-black mb-3" style={{ color: "#555" }}>Zatwierdzone ({approved.length})</h2>
      <div className="space-y-3">
        {approved.map((r) => <ReviewCard key={r.id} review={r} onApprove={approve} onDelete={remove} />)}
      </div>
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
