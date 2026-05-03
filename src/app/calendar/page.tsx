"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, Plus, ArrowRight } from "lucide-react";
import { PRIORITY_COLORS } from "@/lib/constants";

type Task = {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  tags: string[];
};

const DAY_NAMES = ["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Nd"];
const MONTH_NAMES = [
  "Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec",
  "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień",
];

function getCalendarDays(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = (firstDay.getDay() + 6) % 7; // Monday-first
  const days: (Date | null)[] = [];
  for (let i = 0; i < startDow; i++) days.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) days.push(new Date(year, month, d));
  return days;
}

export default function CalendarPage() {
  const { status } = useSession();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Date | null>(null);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [quickPriority, setQuickPriority] = useState("NORMAL");
  const [addingTask, setAddingTask] = useState(false);
  // Time Blocks state
  const [timeBlocks, setTimeBlocks] = useState<{ id: string; title: string; startTime: string; endTime: string; color: string }[]>([]);
  const [showTimeBlockForm, setShowTimeBlockForm] = useState(false);
  const [tbTitle, setTbTitle] = useState("");
  const [tbStart, setTbStart] = useState("09:00");
  const [tbEnd, setTbEnd] = useState("10:00");
  const [tbColor, setTbColor] = useState("#FFE500");
  const [addingTimeBlock, setAddingTimeBlock] = useState(false);

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchTasks = useCallback(async () => {
    const res = await fetch("/api/tasks");
    if (res.ok) {
      const data: Task[] = await res.json();
      setTasks(data.filter((t) => t.dueDate));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (status === "authenticated") fetchTasks();
  }, [status, fetchTasks]);

  // Fetch time blocks when selected day changes
  const fetchTimeBlocks = useCallback(async (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    const res = await fetch(`/api/time-blocks?date=${dateStr}`);
    if (res.ok) {
      const data = await res.json();
      setTimeBlocks(data);
    }
  }, []);

  useEffect(() => {
    if (selected) {
      fetchTimeBlocks(selected);
    }
  }, [selected, fetchTimeBlocks]);

  async function addTimeBlock() {
    if (!tbTitle.trim() || !selected) return;
    setAddingTimeBlock(true);
    const dateStr = selected.toISOString().split("T")[0];
    const startDateTime = new Date(`${dateStr}T${tbStart}`);
    const endDateTime = new Date(`${dateStr}T${tbEnd}`);

    const res = await fetch("/api/time-blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: tbTitle.trim(),
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        date: dateStr,
        color: tbColor,
      }),
    });

    if (res.ok) {
      setTbTitle("");
      setShowTimeBlockForm(false);
      fetchTimeBlocks(selected);
    }
    setAddingTimeBlock(false);
  }

  async function deleteTimeBlock(id: string) {
    const res = await fetch(`/api/time-blocks/${id}`, { method: "DELETE" });
    if (res.ok && selected) {
      fetchTimeBlocks(selected);
    }
  }

  const days = getCalendarDays(viewYear, viewMonth);

  function prevMonth() {
    if (viewMonth === 0) { setViewYear((y) => y - 1); setViewMonth(11); }
    else setViewMonth((m) => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewYear((y) => y + 1); setViewMonth(0); }
    else setViewMonth((m) => m + 1);
  }

  function tasksOnDay(date: Date): Task[] {
    const key = date.toISOString().split("T")[0];
    return tasks.filter((t) => t.dueDate?.startsWith(key));
  }

  async function quickAddTask() {
    if (!quickTitle.trim() || !selected) return;
    setAddingTask(true);
    const dueDate = selected.toISOString().split("T")[0];
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: quickTitle.trim(), dueDate, priority: quickPriority, mood: "ok" }),
    });
    if (res.ok) {
      await fetchTasks();
      setQuickTitle("");
      setQuickPriority("NORMAL");
      setShowQuickAdd(false);
    }
    setAddingTask(false);
  }

  const selectedTasks = selected ? tasksOnDay(selected) : [];
  const isToday = (d: Date) =>
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();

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
        <div className="max-w-3xl mx-auto px-6 py-3 flex items-center gap-4">
          <a href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px", fontSize: "0.85rem" }}>
            ← Wróć
          </a>
          <h1 className="font-black text-xl flex-1">📅 Kalendarz zadań</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Month nav */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={prevMonth} className="nb-btn nb-btn-ghost" style={{ padding: "8px" }}>
            <ChevronLeft size={20} />
          </button>
          <h2 className="text-2xl font-black">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </h2>
          <button onClick={nextMonth} className="nb-btn nb-btn-ghost" style={{ padding: "8px" }}>
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Day names header */}
        <div className="grid grid-cols-7 mb-2">
          {DAY_NAMES.map((d) => (
            <div key={d} className="text-center text-xs font-black py-1" style={{ color: "#888" }}>
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div
          className="grid grid-cols-7 gap-1 mb-8"
          style={{ border: "3px solid #000", borderRadius: "12px", padding: "8px", backgroundColor: "#fff", boxShadow: "4px 4px 0px #000" }}
        >
          {days.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} />;
            const dayTasks = tasksOnDay(day);
            const isSelected = selected?.toDateString() === day.toDateString();
            const isPast = day < today && !isToday(day);

            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelected(isSelected ? null : day)}
                className="relative flex flex-col items-center rounded-lg py-2 px-1 transition-all"
                style={{
                  backgroundColor: isSelected ? "#FFE500" : isToday(day) ? "#B8FF57" : "transparent",
                  border: isSelected ? "2px solid #000" : isToday(day) ? "2px solid #000" : "2px solid transparent",
                  boxShadow: isSelected ? "2px 2px 0px #000" : "none",
                  opacity: isPast ? 0.5 : 1,
                  cursor: "pointer",
                  minHeight: "52px",
                }}
              >
                <span className="font-black text-sm">{day.getDate()}</span>
                {dayTasks.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-0.5 mt-1">
                    {dayTasks.slice(0, 3).map((t) => (
                      <span
                        key={t.id}
                        className="rounded-full"
                        style={{
                          width: "7px", height: "7px",
                          backgroundColor: PRIORITY_COLORS[t.priority] ?? "#e0e0e0",
                          border: "1.5px solid #000",
                        }}
                      />
                    ))}
                    {dayTasks.length > 3 && (
                      <span className="text-xs font-black" style={{ color: "#888", lineHeight: "7px" }}>
                        +{dayTasks.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected day tasks */}
        {selected && (
          <div>
            <h3 className="font-black text-lg mb-3">
              {selected.toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" })}
            </h3>

            {/* Time Blocks Section */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-sm" style={{ color: "#555" }}>⏰ Bloki czasowe</h4>
                <button
                  onClick={() => setShowTimeBlockForm((v) => !v)}
                  className="nb-btn nb-btn-ghost"
                  style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                >
                  {showTimeBlockForm ? "Anuluj" : "+ Dodaj blok"}
                </button>
              </div>

              {showTimeBlockForm && (
                <div className="nb-card p-3 mb-3" style={{ backgroundColor: "#f9f8e8" }}>
                  <input
                    value={tbTitle}
                    onChange={(e) => setTbTitle(e.target.value)}
                    placeholder="Nazwa bloku (np. Focus, Spotkanie)"
                    className="nb-input w-full mb-2"
                    style={{ fontSize: "0.875rem" }}
                  />
                  <div className="flex gap-2 mb-2">
                    <div className="flex-1">
                      <label className="text-xs font-bold" style={{ color: "#888" }}>Od</label>
                      <input
                        type="time"
                        value={tbStart}
                        onChange={(e) => setTbStart(e.target.value)}
                        className="nb-input w-full"
                        style={{ fontSize: "0.875rem" }}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs font-bold" style={{ color: "#888" }}>Do</label>
                      <input
                        type="time"
                        value={tbEnd}
                        onChange={(e) => setTbEnd(e.target.value)}
                        className="nb-input w-full"
                        style={{ fontSize: "0.875rem" }}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 mb-2">
                    {["#FFE500", "#B8FF57", "#00D4FF", "#FF6B6B", "#FFB347"].map((c) => (
                      <button
                        key={c}
                        onClick={() => setTbColor(c)}
                        style={{
                          width: "24px", height: "24px", borderRadius: "50%",
                          backgroundColor: c,
                          border: tbColor === c ? "2px solid #000" : "2px solid transparent",
                        }}
                      />
                    ))}
                  </div>
                  <button
                    onClick={addTimeBlock}
                    disabled={addingTimeBlock || !tbTitle.trim()}
                    className="nb-btn nb-btn-primary w-full"
                    style={{ padding: "8px", fontSize: "0.875rem" }}
                  >
                    {addingTimeBlock ? "Dodawanie..." : "Dodaj blok"}
                  </button>
                </div>
              )}

              {timeBlocks.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {timeBlocks.map((block) => {
                    const start = new Date(block.startTime).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
                    const end = new Date(block.endTime).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
                    return (
                      <div
                        key={block.id}
                        className="flex items-center gap-3 p-3 rounded-xl"
                        style={{ backgroundColor: block.color, border: "2px solid #000" }}
                      >
                        <div className="font-bold text-xs" style={{ color: "#000", minWidth: "70px" }}>
                          {start} - {end}
                        </div>
                        <div className="flex-1 font-black text-sm truncate" style={{ color: "#000" }}>
                          {block.title}
                        </div>
                        <button
                          onClick={() => deleteTimeBlock(block.id)}
                          className="text-xs font-bold"
                          style={{ color: "#000", opacity: 0.6 }}
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs" style={{ color: "#bbb" }}>Brak zaplanowanych bloków</p>
              )}
            </div>

            {selectedTasks.length === 0 ? (
              <div className="nb-card p-6 text-center" style={{ backgroundColor: "#fff" }}>
                <p className="font-medium mb-3" style={{ color: "#555" }}>Brak zadań z terminem na ten dzień.</p>
                <button
                  onClick={() => setShowQuickAdd(true)}
                  className="nb-btn nb-btn-primary"
                  style={{ padding: "8px 16px" }}
                >
                  <Plus size={16} /> Dodaj zadanie
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {selectedTasks.map((t) => (
                  <a
                    key={t.id}
                    href={`/app?task=${t.id}`}
                    className="nb-card p-4 flex items-center gap-3"
                    style={{ backgroundColor: "#fff", textDecoration: "none", color: "inherit" }}
                  >
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: PRIORITY_COLORS[t.priority] ?? "#e0e0e0", border: "2px solid #000" }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-black truncate">{t.title}</p>
                      {t.tags?.[0] && (
                        <span className="text-xs font-bold" style={{ color: "#888" }}>#{t.tags[0]}</span>
                      )}
                    </div>
                    <span
                      className="nb-badge text-xs"
                      style={{
                        backgroundColor: t.status === "DONE" ? "#B8FF57" : "#FFE500",
                        fontSize: "0.65rem",
                      }}
                    >
                      {t.status === "DONE" ? "✓ Gotowe" : "W toku"}
                    </span>
                  </a>
                ))}
                <button
                  onClick={() => setShowQuickAdd(true)}
                  className="nb-btn nb-btn-ghost"
                  style={{ padding: "8px", fontSize: "0.85rem" }}
                >
                  <Plus size={14} /> Dodaj zadanie na ten dzień
                </button>
              </div>
            )}

            {/* Quick-add form */}
            {showQuickAdd && (
              <div className="mt-3 nb-card p-4" style={{ backgroundColor: "#f9f8e8" }}>
                <p className="font-black text-sm mb-2">Nowe zadanie na {selected?.toLocaleDateString("pl-PL", { day: "numeric", month: "long" })}</p>
                <div className="flex gap-2 mb-2">
                  <input
                    className="nb-input flex-1"
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    placeholder="Tytuł zadania…"
                    onKeyDown={(e) => { if (e.key === "Enter") quickAddTask(); if (e.key === "Escape") setShowQuickAdd(false); }}
                    autoFocus
                  />
                  <button onClick={quickAddTask} disabled={addingTask || !quickTitle.trim()} className="nb-btn nb-btn-primary" style={{ padding: "8px 12px" }}>
                    {addingTask ? <Loader2 size={14} className="animate-spin" /> : <ArrowRight size={14} />}
                  </button>
                  <button onClick={() => setShowQuickAdd(false)} className="nb-btn nb-btn-ghost" style={{ padding: "8px 10px" }}>✕</button>
                </div>
                <select
                  className="nb-input w-full"
                  value={quickPriority}
                  onChange={(e) => setQuickPriority(e.target.value)}
                  style={{ fontSize: "0.85rem" }}
                >
                  <option value="URGENT">⚠️ Pilne</option>
                  <option value="HIGH">🔴 Wysoki</option>
                  <option value="NORMAL">🔵 Normalny</option>
                  <option value="LOW">⚪ Niski</option>
                </select>
              </div>
            )}
          </div>
        )}

        {/* Legend */}
        <div className="mt-8 nb-card p-4" style={{ backgroundColor: "#f9f8e8" }}>
          <p className="text-xs font-black mb-2" style={{ color: "#888" }}>LEGENDA</p>
          <div className="flex flex-wrap gap-3">
            {[
              { color: "#FF6B6B", label: "Pilne" },
              { color: "#FFB347", label: "Wysoki" },
              { color: "#00D4FF", label: "Normalny" },
              { color: "#e0e0e0", label: "Niski" },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className="rounded-full" style={{ width: "10px", height: "10px", backgroundColor: color, border: "2px solid #000", display: "inline-block" }} />
                <span className="text-xs font-bold" style={{ color: "#555" }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
