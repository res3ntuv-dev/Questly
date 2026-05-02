"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Target, Trash2, X, CheckCircle2, Clock, Loader2, Edit2, Check } from "lucide-react";
import Link from "next/link";

type TaskRow = { id: string; status: string };

type Goal = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
  status: string;
  targetDate: string | null;
  progress: number;
  tasks: TaskRow[];
};

const COLOR_OPTIONS = ["#FFE500", "#B8FF57", "#00D4FF", "#FF6B6B", "#FFB347", "#c084fc", "#f472b6", "#86efac"];
const EMOJI_OPTIONS = ["🎯", "🚀", "💡", "💪", "📚", "🏆", "🌟", "❤️", "🧠", "🎨", "💰", "🌱"];

function getProgress(tasks: TaskRow[]): number {
  if (tasks.length === 0) return 0;
  const done = tasks.filter((t) => t.status === "DONE").length;
  return Math.round((done / tasks.length) * 100);
}

export default function GoalsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newEmoji, setNewEmoji] = useState("🎯");
  const [newColor, setNewColor] = useState("#FFE500");
  const [newDate, setNewDate] = useState("");

  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchGoals = useCallback(async () => {
    const res = await fetch("/api/goals");
    if (res.ok) setGoals(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (status === "authenticated") fetchGoals();
  }, [status, fetchGoals]);

  async function addGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAdding(true);
    await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTitle, description: newDesc, emoji: newEmoji, color: newColor, targetDate: newDate || null }),
    });
    setNewTitle(""); setNewDesc(""); setNewEmoji("🎯"); setNewColor("#FFE500"); setNewDate("");
    setShowAdd(false);
    setAdding(false);
    fetchGoals();
  }

  async function saveEdit(id: string) {
    setSaving(true);
    await fetch(`/api/goals/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: editTitle, description: editDesc }),
    });
    setEditingId(null);
    setSaving(false);
    fetchGoals();
  }

  async function archiveGoal(id: string) {
    await fetch(`/api/goals/${id}`, { method: "DELETE" });
    fetchGoals();
  }

  async function toggleStatus(goal: Goal) {
    const next = goal.status === "active" ? "completed" : "active";
    await fetch(`/api/goals/${goal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    fetchGoals();
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
        <Loader2 size={32} className="animate-spin" />
      </div>
    );
  }

  const active = goals.filter((g) => g.status === "active");
  const completed = goals.filter((g) => g.status === "completed");

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px" }}>
            <ArrowLeft size={18} /> Wróć
          </Link>
          <span className="font-black text-lg">🎯 Cele</span>
          <button
            onClick={() => setShowAdd(true)}
            className="nb-btn nb-btn-primary"
            style={{ padding: "6px 14px" }}
          >
            <Plus size={16} /> Nowy cel
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* Add form */}
        {showAdd && (
          <div className="nb-card p-5" style={{ backgroundColor: "#fff" }}>
            <div className="flex items-center justify-between mb-4">
              <span className="font-black">Nowy cel</span>
              <button onClick={() => setShowAdd(false)} className="nb-btn nb-btn-ghost" style={{ padding: "4px" }}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={addGoal} className="flex flex-col gap-3">
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Cel, np. Nauczyć się TypeScript"
                className="nb-input"
                autoFocus
              />
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Opis (opcjonalnie)"
                className="nb-input"
                rows={2}
                style={{ resize: "none" }}
              />
              <div>
                <p className="text-xs font-bold mb-2" style={{ color: "#555" }}>Emoji</p>
                <div className="flex flex-wrap gap-2">
                  {EMOJI_OPTIONS.map((em) => (
                    <button
                      key={em} type="button"
                      onClick={() => setNewEmoji(em)}
                      className="rounded-lg text-xl"
                      style={{
                        width: "38px", height: "38px",
                        border: newEmoji === em ? "3px solid #000" : "2px solid #ccc",
                        backgroundColor: newEmoji === em ? "#FFE500" : "#f9f8e8",
                      }}
                    >{em}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold mb-2" style={{ color: "#555" }}>Kolor</p>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c} type="button"
                      onClick={() => setNewColor(c)}
                      style={{
                        width: "28px", height: "28px", borderRadius: "6px", backgroundColor: c,
                        border: newColor === c ? "3px solid #000" : "2px solid #ccc",
                      }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold mb-1" style={{ color: "#555" }}>Termin (opcjonalnie)</p>
                <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="nb-input" />
              </div>
              <button
                type="submit"
                disabled={!newTitle.trim() || adding}
                className="nb-btn nb-btn-primary justify-center"
                style={{ padding: "12px" }}
              >
                {adding ? <Loader2 size={16} className="animate-spin" /> : <><Plus size={16} /> Dodaj cel</>}
              </button>
            </form>
          </div>
        )}

        {/* Empty state */}
        {goals.length === 0 && !showAdd && (
          <div className="nb-card p-10 text-center" style={{ backgroundColor: "#fff" }}>
            <div className="text-5xl mb-3">🎯</div>
            <p className="font-black text-lg mb-1">Brak celów</p>
            <p className="font-medium text-sm mb-4" style={{ color: "#888" }}>
              Dodaj pierwszy cel i połącz z nim zadania
            </p>
            <button onClick={() => setShowAdd(true)} className="nb-btn nb-btn-primary">
              <Plus size={16} /> Dodaj cel
            </button>
          </div>
        )}

        {/* Active goals */}
        {active.length > 0 && (
          <section>
            <h2 className="font-black text-sm mb-3 uppercase tracking-wider" style={{ color: "#888" }}>
              Aktywne ({active.length})
            </h2>
            <div className="flex flex-col gap-3">
              {active.map((goal) => {
                const pct = getProgress(goal.tasks);
                const isEditing = editingId === goal.id;
                return (
                  <div key={goal.id} className="nb-card p-5" style={{ backgroundColor: "#fff" }}>
                    <div className="flex items-start gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                        style={{ backgroundColor: goal.color, border: "3px solid #000", boxShadow: "3px 3px 0 #000" }}
                      >
                        {goal.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        {isEditing ? (
                          <div className="flex flex-col gap-2">
                            <input
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="nb-input"
                              autoFocus
                            />
                            <textarea
                              value={editDesc}
                              onChange={(e) => setEditDesc(e.target.value)}
                              className="nb-input"
                              rows={2}
                              style={{ resize: "none" }}
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => saveEdit(goal.id)}
                                disabled={saving}
                                className="nb-btn nb-btn-primary"
                                style={{ padding: "5px 12px", fontSize: "0.8rem" }}
                              >
                                {saving ? <Loader2 size={14} className="animate-spin" /> : <><Check size={14} /> Zapisz</>}
                              </button>
                              <button onClick={() => setEditingId(null)} className="nb-btn nb-btn-ghost" style={{ padding: "5px 10px", fontSize: "0.8rem" }}>
                                Anuluj
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <h3 className="font-black text-base leading-snug">{goal.title}</h3>
                            {goal.description && (
                              <p className="text-sm font-medium mt-0.5" style={{ color: "#666" }}>{goal.description}</p>
                            )}
                          </>
                        )}

                        {/* Progress bar */}
                        {goal.tasks.length > 0 && !isEditing && (
                          <div className="mt-3">
                            <div className="flex justify-between text-xs font-bold mb-1" style={{ color: "#888" }}>
                              <span>{goal.tasks.filter((t) => t.status === "DONE").length}/{goal.tasks.length} zadań</span>
                              <span>{pct}%</span>
                            </div>
                            <div className="w-full rounded-full" style={{ height: "8px", backgroundColor: "#e0e0e0", border: "1.5px solid #000" }}>
                              <div
                                className="rounded-full"
                                style={{
                                  width: `${pct}%`,
                                  height: "100%",
                                  backgroundColor: pct === 100 ? "#B8FF57" : goal.color,
                                  transition: "width 0.5s ease",
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {goal.targetDate && !isEditing && (
                          <div className="flex items-center gap-1 mt-2 text-xs font-bold" style={{ color: "#888" }}>
                            <Clock size={12} />
                            <span>Do: {new Date(goal.targetDate).toLocaleDateString("pl-PL")}</span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      {!isEditing && (
                        <div className="flex gap-1 flex-shrink-0">
                          <button
                            onClick={() => { setEditingId(goal.id); setEditTitle(goal.title); setEditDesc(goal.description); }}
                            className="nb-btn nb-btn-ghost"
                            style={{ padding: "5px" }}
                            title="Edytuj"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => toggleStatus(goal)}
                            className="nb-btn nb-btn-ghost"
                            style={{ padding: "5px", color: "#B8FF57" }}
                            title="Oznacz jako ukończony"
                          >
                            <CheckCircle2 size={14} />
                          </button>
                          <button
                            onClick={() => archiveGoal(goal.id)}
                            className="nb-btn nb-btn-ghost"
                            style={{ padding: "5px", color: "#FF6B6B" }}
                            title="Usuń"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Completed goals */}
        {completed.length > 0 && (
          <section>
            <h2 className="font-black text-sm mb-3 uppercase tracking-wider" style={{ color: "#B8FF57" }}>
              ✅ Ukończone ({completed.length})
            </h2>
            <div className="flex flex-col gap-3">
              {completed.map((goal) => (
                <div key={goal.id} className="nb-card p-4 flex items-center gap-3" style={{ backgroundColor: "#f9f9f9", opacity: 0.8 }}>
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                    style={{ backgroundColor: goal.color, border: "2px solid #000" }}
                  >
                    {goal.emoji}
                  </div>
                  <div className="flex-1">
                    <p className="font-black text-sm line-through" style={{ color: "#666" }}>{goal.title}</p>
                  </div>
                  <button
                    onClick={() => toggleStatus(goal)}
                    className="nb-btn nb-btn-ghost text-xs font-bold"
                    style={{ padding: "4px 8px" }}
                  >
                    <Target size={12} /> Reaktywuj
                  </button>
                  <button
                    onClick={() => archiveGoal(goal.id)}
                    className="nb-btn nb-btn-ghost"
                    style={{ padding: "5px", color: "#FF6B6B" }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
