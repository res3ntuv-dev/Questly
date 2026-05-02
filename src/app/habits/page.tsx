"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Flame, Trash2, X } from "lucide-react";

type HabitLog = { id: string; date: string };
type HabitType = "boolean" | "count" | "time";

type Habit = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  habitType: HabitType;
  targetValue: number | null;
  stackAfterId: string | null;
  streakDays: number;
  bestStreak: number;
  lastLogDate: string | null;
  logs: HabitLog[];
};

const HABIT_TYPE_LABELS: Record<HabitType, string> = {
  boolean: "Tak/Nie",
  count: "Liczba",
  time: "Czas (min)",
};

const EMOJI_OPTIONS = ["✅", "💪", "🏃", "📚", "💧", "🧘", "🥗", "😴", "🎯", "✍️", "🚫", "🌿"];
const COLOR_OPTIONS = ["#FFE500", "#B8FF57", "#00D4FF", "#FF6B6B", "#FFB347", "#c084fc", "#f472b6", "#86efac"];

function getLastNDays(n: number): string[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    d.setHours(0, 0, 0, 0);
    return d.toISOString().split("T")[0];
  });
}

function isLoggedToday(habit: Habit): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return habit.logs.some((l) => new Date(l.date).toISOString().split("T")[0] === today.toISOString().split("T")[0]);
}

export default function HabitsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("✅");
  const [newColor, setNewColor] = useState("#FFE500");
  const [newHabitType, setNewHabitType] = useState<HabitType>("boolean");
  const [newTargetValue, setNewTargetValue] = useState("");
  const [newStackAfterId, setNewStackAfterId] = useState("");
  const [adding, setAdding] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);
  const [editingHabit, setEditingHabit] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmoji, setEditEmoji] = useState("");
  const [editColor, setEditColor] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchHabits = useCallback(async () => {
    const res = await fetch("/api/habits");
    if (res.ok) setHabits(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (status === "authenticated") fetchHabits();
  }, [status, fetchHabits]);

  async function toggleLog(habitId: string) {
    setToggling(habitId);
    await fetch(`/api/habits/${habitId}/log`, { method: "POST" });
    await fetchHabits();
    setToggling(null);
  }

  async function saveEditHabit(habitId: string) {
    if (!editName.trim()) return;
    setSavingEdit(true);
    await fetch(`/api/habits/${habitId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName.trim(), emoji: editEmoji, color: editColor }),
    });
    await fetchHabits();
    setEditingHabit(null);
    setSavingEdit(false);
  }

  async function addHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName.trim(),
        emoji: newEmoji,
        color: newColor,
        habitType: newHabitType,
        targetValue: newTargetValue ? parseInt(newTargetValue) : null,
        stackAfterId: newStackAfterId || null,
      }),
    });
    setNewName("");
    setNewEmoji("✅");
    setNewColor("#FFE500");
    setNewHabitType("boolean");
    setNewTargetValue("");
    setNewStackAfterId("");
    setShowAdd(false);
    setAdding(false);
    fetchHabits();
  }

  async function archiveHabit(habitId: string) {
    await fetch(`/api/habits/${habitId}`, { method: "DELETE" });
    setConfirmDelete(null);
    fetchHabits();
  }

  const [viewDays, setViewDays] = useState<7 | 30>(7);
  const dayKeys = getLastNDays(viewDays);
  const DAY_SHORT = ["Pn", "Wt", "Śr", "Cz", "Pt", "Sb", "Nd"];

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "var(--background)" }} className="sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-6 py-3 flex items-center gap-4">
          <a href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px", fontSize: "0.85rem" }}>← Wróć</a>
          <h1 className="font-black text-xl flex-1">🔁 Habit Tracker</h1>
          <div className="flex rounded-xl overflow-hidden" style={{ border: "2px solid #000" }}>
            <button
              onClick={() => setViewDays(7)}
              className="font-black text-xs px-3 py-1.5"
              style={{ backgroundColor: viewDays === 7 ? "#000" : "#fff", color: viewDays === 7 ? "#FFE500" : "#000", borderRight: "1px solid #000" }}
            >7d</button>
            <button
              onClick={() => setViewDays(30)}
              className="font-black text-xs px-3 py-1.5"
              style={{ backgroundColor: viewDays === 30 ? "#000" : "#fff", color: viewDays === 30 ? "#FFE500" : "#000" }}
            >30d</button>
          </div>
          <button onClick={() => setShowAdd(true)} className="nb-btn nb-btn-primary" style={{ padding: "8px 16px" }}>
            <Plus size={18} /> Nowy nawyk
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {habits.length === 0 && !showAdd && (
          <div className="nb-card p-10 text-center" style={{ backgroundColor: "#fff" }}>
            <div className="text-5xl mb-4">🔁</div>
            <h2 className="text-xl font-black mb-2">Brak nawyków</h2>
            <p className="font-medium mb-6" style={{ color: "#555" }}>Dodaj nawyk i śledź go każdego dnia.</p>
            <button onClick={() => setShowAdd(true)} className="nb-btn nb-btn-primary justify-center" style={{ padding: "12px 24px" }}>
              <Plus size={18} /> Dodaj nawyk
            </button>
          </div>
        )}

        {/* Add habit form */}
        {showAdd && (
          <div className="nb-card p-5 mb-6" style={{ backgroundColor: "#fff" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-lg">Nowy nawyk</h3>
              <button onClick={() => setShowAdd(false)} className="nb-btn nb-btn-ghost" style={{ padding: "4px" }}><X size={16} /></button>
            </div>
            <form onSubmit={addHabit} className="flex flex-col gap-4">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nazwa nawyku, np. Wypij 2L wody"
                className="nb-input"
                autoFocus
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
                        width: "40px", height: "40px",
                        border: newEmoji === em ? "3px solid #000" : "2px solid #ccc",
                        boxShadow: newEmoji === em ? "2px 2px 0 #000" : "none",
                        backgroundColor: newEmoji === em ? "#FFE500" : "#f9f8e8",
                      }}
                    >
                      {em}
                    </button>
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
                      className="rounded-lg"
                      style={{
                        width: "32px", height: "32px", backgroundColor: c,
                        border: newColor === c ? "3px solid #000" : "2px solid #ccc",
                        boxShadow: newColor === c ? "2px 2px 0 #000" : "none",
                      }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold mb-2" style={{ color: "#555" }}>Typ nawyku</p>
                <div className="flex gap-2">
                  {(["boolean", "count", "time"] as HabitType[]).map((t) => (
                    <button
                      key={t} type="button"
                      onClick={() => setNewHabitType(t)}
                      className="flex-1 nb-btn"
                      style={{
                        padding: "6px 8px",
                        fontSize: "0.75rem",
                        fontWeight: 900,
                        backgroundColor: newHabitType === t ? "#000" : "#fff",
                        color: newHabitType === t ? "#FFE500" : "#000",
                        border: "2px solid #000",
                      }}
                    >
                      {HABIT_TYPE_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>
              {newHabitType !== "boolean" && (
                <input
                  type="number"
                  min={1}
                  value={newTargetValue}
                  onChange={(e) => setNewTargetValue(e.target.value)}
                  placeholder={newHabitType === "count" ? "Cel: ile razy?" : "Cel: ile minut?"}
                  className="nb-input"
                />
              )}
              {habits.length > 0 && (
                <div>
                  <p className="text-xs font-bold mb-1" style={{ color: "#555" }}>Stack po (opcjonalnie)</p>
                  <select
                    value={newStackAfterId}
                    onChange={(e) => setNewStackAfterId(e.target.value)}
                    className="nb-input"
                    style={{ fontSize: "0.85rem" }}
                  >
                    <option value="">— brak —</option>
                    {habits.map((h) => (
                      <option key={h.id} value={h.id}>{h.emoji} {h.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <button
                type="submit"
                disabled={!newName.trim() || adding}
                className="nb-btn nb-btn-primary justify-center"
                style={{ padding: "12px" }}
              >
                {adding ? <Loader2 size={18} className="animate-spin" /> : <><Plus size={18} /> Dodaj</>}
              </button>
            </form>
          </div>
        )}

        {/* Habits list */}
        <div className="flex flex-col gap-4">
          {habits.map((habit) => {
            const loggedToday = isLoggedToday(habit);
            return (
              <div key={habit.id} className="nb-card p-5" style={{ backgroundColor: "#fff" }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                      style={{ backgroundColor: habit.color, border: "3px solid #000", boxShadow: "3px 3px 0 #000" }}
                    >
                      {habit.emoji}
                    </div>
                    <div>
                      <h3 className="font-black text-base">{habit.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1 text-sm font-black" style={{ color: habit.streakDays > 0 ? "#FF6B6B" : "#aaa" }}>
                          <Flame size={14} /> {habit.streakDays} dni
                        </span>
                        {habit.bestStreak > 1 && (
                          <span className="text-xs font-bold" style={{ color: "#aaa" }}>
                            rekord: {habit.bestStreak}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleLog(habit.id)}
                      disabled={toggling === habit.id}
                      className="nb-btn font-black"
                      style={{
                        padding: "10px 18px",
                        backgroundColor: loggedToday ? "#B8FF57" : "#fff",
                        border: `3px solid ${loggedToday ? "#000" : "#ccc"}`,
                        boxShadow: loggedToday ? "3px 3px 0 #000" : "none",
                        fontSize: "1rem",
                      }}
                    >
                      {toggling === habit.id ? <Loader2 size={16} className="animate-spin" /> : loggedToday ? "✓ Zrobione" : "Zrób dziś"}
                    </button>
                    {confirmDelete === habit.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => archiveHabit(habit.id)}
                          className="nb-btn"
                          style={{ padding: "6px 10px", backgroundColor: "#FF6B6B", border: "2px solid #000", color: "#fff", fontWeight: 900, fontSize: "0.75rem" }}
                        >
                          Usuń
                        </button>
                        <button
                          onClick={() => setConfirmDelete(null)}
                          className="nb-btn nb-btn-ghost"
                          style={{ padding: "6px 8px" }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-1">
                        <button
                          onClick={() => { setEditingHabit(habit.id); setEditName(habit.name); setEditEmoji(habit.emoji); setEditColor(habit.color); }}
                          className="nb-btn nb-btn-ghost"
                          style={{ padding: "8px", color: "#aaa" }}
                          title="Edytuj nawyk"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => setConfirmDelete(habit.id)}
                          className="nb-btn nb-btn-ghost"
                          style={{ padding: "8px", color: "#ccc" }}
                          title="Usuń nawyk"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline edit panel */}
                {editingHabit === habit.id && (
                  <div className="mt-3 p-3 rounded-lg flex gap-2 flex-wrap items-center" style={{ backgroundColor: "#f9f8e8", border: "2px solid #000" }}>
                    <input
                      className="nb-input flex-1"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Nazwa nawyku"
                      style={{ minWidth: "120px" }}
                    />
                    <input
                      className="nb-input"
                      value={editEmoji}
                      onChange={(e) => setEditEmoji(e.target.value)}
                      placeholder="Emoji"
                      style={{ width: "64px", textAlign: "center", fontSize: "1.2rem" }}
                    />
                    <input
                      type="color"
                      value={editColor}
                      onChange={(e) => setEditColor(e.target.value)}
                      style={{ width: "40px", height: "36px", border: "2px solid #000", borderRadius: "6px", cursor: "pointer", padding: "2px" }}
                    />
                    <button onClick={() => saveEditHabit(habit.id)} disabled={savingEdit} className="nb-btn nb-btn-primary" style={{ padding: "8px 12px" }}>
                      {savingEdit ? <Loader2 size={14} className="animate-spin" /> : "Zapisz"}
                    </button>
                    <button onClick={() => setEditingHabit(null)} className="nb-btn nb-btn-ghost" style={{ padding: "8px 10px" }}>Anuluj</button>
                  </div>
                )}

                {/* Heatmap — 7 or 30 day view */}
                {viewDays === 7 ? (
                  <div className="flex gap-1.5">
                    {dayKeys.map((dayKey) => {
                      const logged = habit.logs.some((l) => new Date(l.date).toISOString().split("T")[0] === dayKey);
                      const dow = new Date(dayKey).getDay();
                      const dayLabel = DAY_SHORT[(dow + 6) % 7];
                      return (
                        <div key={dayKey} className="flex flex-col items-center gap-1 flex-1">
                          <div
                            className="rounded-lg w-full"
                            style={{
                              height: "28px",
                              backgroundColor: logged ? habit.color : "#f0f0f0",
                              border: `2px solid ${logged ? "#000" : "#e0e0e0"}`,
                              boxShadow: logged ? "2px 2px 0 #000" : "none",
                            }}
                          />
                          <span className="text-xs font-bold" style={{ color: "#aaa" }}>{dayLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-1">
                      {dayKeys.map((dayKey) => {
                        const logged = habit.logs.some((l) => new Date(l.date).toISOString().split("T")[0] === dayKey);
                        const day = new Date(dayKey).getDate();
                        return (
                          <div
                            key={dayKey}
                            title={dayKey}
                            className="flex items-center justify-center rounded-md font-black"
                            style={{
                              width: "28px", height: "28px", fontSize: "9px",
                              backgroundColor: logged ? habit.color : "#f0f0f0",
                              border: `1.5px solid ${logged ? "#000" : "#e0e0e0"}`,
                              boxShadow: logged ? "1px 1px 0 #000" : "none",
                              color: logged ? "#000" : "#bbb",
                            }}
                          >{day}</div>
                        );
                      })}
                    </div>
                    <p className="text-xs font-medium mt-2" style={{ color: "#888" }}>
                      {habit.logs.filter((l) => dayKeys.includes(new Date(l.date).toISOString().split("T")[0])).length} / 30 dni
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
