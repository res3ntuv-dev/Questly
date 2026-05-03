"use client";

import { useState, useEffect } from "react";
import { X, Loader2, ArrowRight, Sparkles, Zap, CheckSquare, Square } from "lucide-react";
import { useModalA11y } from "@/hooks/useModalA11y";

const MOODS = [
  { value: 1, emoji: "😵", label: "Rozkład" },
  { value: 2, emoji: "😔", label: "Słabo" },
  { value: 3, emoji: "😐", label: "Średnio" },
  { value: 4, emoji: "😊", label: "Dobrze" },
  { value: 5, emoji: "🔥", label: "Na maksa" },
];

interface DailyCheckinProps {
  onClose: () => void;
  onComplete: () => void;
}

export function DailyCheckin({ onClose, onComplete }: DailyCheckinProps) {
  const { overlayProps, containerProps } = useModalA11y({ isOpen: true, onClose, labelledById: "checkin-title" });
  const IS_EVENING = new Date().getHours() >= 18;
  const [step, setStep] = useState<"mood" | "plan" | "done" | "summary" | "already">("mood");
  const [mood, setMood] = useState<number>(3);
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState<{ summary: string; tip: string; xpToday: number; doneCount: number } | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [existingCheckin, setExistingCheckin] = useState<{ mood: number } | null>(null);
  const [pendingTasks, setPendingTasks] = useState<{ id: string; title: string }[]>([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());
  const [habits, setHabits] = useState<{ id: string; name: string; emoji: string; streakDays: number }[]>([]);
  const [selectedHabitIds, setSelectedHabitIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    Promise.all([
      fetch("/api/tasks?status=PENDING&limit=20").then((r) => r.json()).catch(() => []),
      fetch("/api/user/checkin").then((r) => r.json()).catch(() => ({})),
      fetch("/api/habits").then((r) => r.json()).catch(() => []),
    ]).then(([tasksData, checkinData, habitsData]) => {
      const tasks = Array.isArray(tasksData) ? tasksData : (tasksData.tasks ?? []);
      setPendingTasks(tasks.slice(0, 20).map((t: { id: string; title: string }) => ({ id: t.id, title: t.title })));
      setHabits(Array.isArray(habitsData) ? habitsData.slice(0, 10) : []);
      if (checkinData.done && checkinData.checkin) {
        setExistingCheckin({ mood: checkinData.checkin.mood });
        setMood(checkinData.checkin.mood ?? 3);
        setStep("already");
      }
    });
  }, []);

  function toggleHabit(id: string) {
    setSelectedHabitIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleTask(id: string) {
    setSelectedTaskIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSubmit() {
    setLoading(true);
    const plannedTasks = [
      ...Array.from(selectedTaskIds).map((id) => pendingTasks.find((t) => t.id === id)?.title ?? "").filter(Boolean),
      ...plan.split("\n").map((l) => l.trim()).filter(Boolean),
    ];

    try {
      await fetch("/api/user/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood, notes: plan, plannedTasks }),
      });

      // Log selected habits (connection: Habits + Daily Check-in)
      if (selectedHabitIds.size > 0) {
        await Promise.all(
          Array.from(selectedHabitIds).map((habitId) =>
            fetch(`/api/habits/${habitId}/log`, { method: "POST" }).catch(() => null)
          )
        );
      }
    } catch {
      // silent — checkin is best-effort, proceed to next step
    } finally {
      setLoading(false);
    }

    if (IS_EVENING) {
      setStep("summary");
      setLoadingSummary(true);
      fetch("/api/user/checkin/summary")
        .then((r) => r.json())
        .then((d) => { setAiSummary(d); setLoadingSummary(false); })
        .catch(() => setLoadingSummary(false));
    } else {
      setStep("done");
      setTimeout(() => onComplete(), 1500);
    }
  }

  const selectedMood = MOODS.find((m) => m.value === mood)!;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
      {...overlayProps}
    >
      <div className="nb-card p-7 w-full max-w-md" style={{ backgroundColor: "#fff" }} {...containerProps}>

        {/* STEP: ALREADY DONE */}
        {step === "already" && existingCheckin && (
          <div className="py-2">
            <div className="text-center mb-5">
              <div className="text-5xl mb-3">{MOODS.find((m) => m.value === existingCheckin.mood)?.emoji ?? "😐"}</div>
              <h3 className="text-xl font-black mb-1">Check-in już zrobiony dziś!</h3>
              <p className="font-medium" style={{ color: "#555" }}>
                Nastój: <strong>{MOODS.find((m) => m.value === existingCheckin.mood)?.label}</strong> ({existingCheckin.mood}/5)
              </p>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setStep("mood")}
                className="nb-btn nb-btn-ghost flex-1 justify-center"
              >
                Zaktualizuj
              </button>
              <button
                onClick={onClose}
                className="nb-btn nb-btn-primary flex-1 justify-center"
              >
                Zamknij
              </button>
            </div>
          </div>
        )}

        {step !== "already" && (
        <>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="nb-badge mb-1" style={{ backgroundColor: IS_EVENING ? "#B8FF57" : "#FFE500" }}>
              {IS_EVENING ? "🌙 Wieczorny check-in" : "☀️ Poranny check-in"}
            </div>
            <h2 id="checkin-title" className="text-2xl font-black">
              {IS_EVENING ? "Jak minął dzień?" : "Jak zaczynasz dzień?"}
            </h2>
          </div>
          <button onClick={onClose} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }} aria-label="Zamknij check-in">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* STEP: MOOD */}
        {step === "mood" && (
          <>
            <p className="font-medium mb-5" style={{ color: "#555" }}>
              Wybierz swój aktualny nastrój:
            </p>
            <div className="flex gap-2 mb-8">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMood(m.value)}
                  className="flex-1 flex flex-col items-center gap-1 p-3 rounded-xl transition-all"
                  style={{
                    border: `3px solid ${mood === m.value ? "#000" : "#e0e0e0"}`,
                    backgroundColor: mood === m.value ? "#FFE500" : "#fff",
                    boxShadow: mood === m.value ? "3px 3px 0px #000" : "none",
                    transform: mood === m.value ? "translate(-2px, -2px)" : "none",
                  }}
                >
                  <span className="text-2xl">{m.emoji}</span>
                  <span className="text-xs font-bold">{m.label}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep("plan")}
              className="nb-btn nb-btn-primary w-full justify-center text-lg"
              style={{ padding: "14px" }}
            >
              Dalej <ArrowRight size={20} />
            </button>
          </>
        )}

        {/* STEP: PLAN */}
        {step === "plan" && (
          <>
            <div className="flex items-center gap-3 mb-5 p-3 rounded-xl" style={{ backgroundColor: "#f9f8e8", border: "2px solid #000" }}>
              <span className="text-3xl">{selectedMood.emoji}</span>
              <div>
                <p className="font-black">{selectedMood.label}</p>
                <p className="text-xs font-medium" style={{ color: "#555" }}>Nastrój {mood}/5</p>
              </div>
            </div>

            <label className="block font-bold mb-2 text-sm">
              {IS_EVENING
                ? "Co chcesz zapamiętać z dzisiaj? (opcjonalne)"
                : "Co planujesz zrobić dziś? (opcjonalne)"}
            </label>

            {!IS_EVENING && habits.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-bold mb-2" style={{ color: "#555" }}>Nawyki na dziś:</p>
                <div className="flex flex-col gap-1" style={{ maxHeight: "120px", overflowY: "auto" }}>
                  {habits.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => toggleHabit(h.id)}
                      className="flex items-center gap-2 rounded-lg text-left"
                      style={{
                        padding: "7px 10px",
                        border: selectedHabitIds.has(h.id) ? "2px solid #000" : "2px solid #e0e0e0",
                        backgroundColor: selectedHabitIds.has(h.id) ? "#B8FF57" : "#f9f8e8",
                        cursor: "pointer",
                      }}
                    >
                      {selectedHabitIds.has(h.id)
                        ? <CheckSquare size={15} style={{ flexShrink: 0 }} />
                        : <Square size={15} style={{ flexShrink: 0, color: "#aaa" }} />}
                      <span className="text-base" style={{ flexShrink: 0 }}>{h.emoji}</span>
                      <span className="text-sm font-medium truncate flex-1">{h.name}</span>
                      {h.streakDays > 0 && (
                        <span className="text-xs font-bold" style={{ color: "#FF6B6B" }}>🔥{h.streakDays}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!IS_EVENING && pendingTasks.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-bold mb-2" style={{ color: "#555" }}>Wybierz z listy zadań:</p>
                <div className="flex flex-col gap-1" style={{ maxHeight: "160px", overflowY: "auto" }}>
                  {pendingTasks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTask(t.id)}
                      className="flex items-center gap-2 rounded-lg text-left"
                      style={{
                        padding: "7px 10px",
                        border: selectedTaskIds.has(t.id) ? "2px solid #000" : "2px solid #e0e0e0",
                        backgroundColor: selectedTaskIds.has(t.id) ? "#FFE500" : "#f9f8e8",
                        cursor: "pointer",
                      }}
                    >
                      {selectedTaskIds.has(t.id)
                        ? <CheckSquare size={15} style={{ flexShrink: 0 }} />
                        : <Square size={15} style={{ flexShrink: 0, color: "#aaa" }} />}
                      <span className="text-sm font-medium truncate">{t.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <textarea
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              placeholder={IS_EVENING
                ? "np. Skończyłem raport, miałem dobry fokus..."
                : "Dodaj własne notatki (opcjonalnie)"}
              rows={IS_EVENING ? 4 : 2}
              className="nb-input mb-6"
              style={{ resize: "none", fontFamily: "inherit" }}
            />

            <div className="flex gap-3">
              <button
                onClick={() => setStep("mood")}
                className="nb-btn nb-btn-ghost"
                style={{ padding: "12px 20px" }}
              >
                Wróć
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="nb-btn nb-btn-primary flex-1 justify-center text-lg"
                style={{ padding: "14px" }}
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : <>Zapisz ✓</>}
              </button>
            </div>
          </>
        )}

        {/* STEP: DONE */}
        {step === "done" && (
          <div className="text-center py-4">
            <div className="text-5xl mb-4">{selectedMood.emoji}</div>
            <h3 className="text-2xl font-black mb-2">Zapisano!</h3>
            <p className="font-medium" style={{ color: "#555" }}>
              {IS_EVENING
                ? "Dobranoc! Jutro nowy dzień. 🌙"
                : "Czas na pierwszy krok! ☀️"}
            </p>
          </div>
        )}

        {/* STEP: AI SUMMARY */}
        {step === "summary" && (
          <div className="py-2">
            <div className="text-center mb-5">
              <div className="text-4xl mb-2">{selectedMood.emoji}</div>
              <div className="nb-badge inline-flex" style={{ backgroundColor: "#B8FF57" }}>
                <Sparkles size={12} /> Podsumowanie dnia z AI
              </div>
            </div>

            {loadingSummary ? (
              <div className="flex items-center justify-center gap-2 py-6 font-medium" style={{ color: "#555" }}>
                <Loader2 size={20} className="animate-spin" />
                AI analizuje Twój dzień...
              </div>
            ) : aiSummary ? (
              <>
                {aiSummary.xpToday > 0 && (
                  <div className="flex items-center gap-2 mb-4 p-3 rounded-xl" style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}>
                    <Zap size={18} strokeWidth={2.5} />
                    <span className="font-black">+{aiSummary.xpToday} XP dzisiaj</span>
                    <span className="font-medium text-sm" style={{ color: "#555" }}>({aiSummary.doneCount} kroków)</span>
                  </div>
                )}
                <div className="p-4 rounded-xl mb-4" style={{ backgroundColor: "#f9f8e8", border: "2px solid #000" }}>
                  <p className="font-medium leading-relaxed" style={{ color: "#333" }}>{aiSummary.summary}</p>
                </div>
                {aiSummary.tip && (
                  <div className="p-3 rounded-xl" style={{ backgroundColor: "#00D4FF", border: "2px solid #000" }}>
                    <p className="text-xs font-black mb-1">TIP NA JUTRO:</p>
                    <p className="font-bold text-sm">{aiSummary.tip}</p>
                  </div>
                )}
              </>
            ) : (
              <p className="font-medium text-center" style={{ color: "#555" }}>Brak danych z dzisiaj.</p>
            )}

            <button
              onClick={onComplete}
              className="nb-btn nb-btn-primary w-full justify-center mt-5"
              style={{ padding: "14px" }}
            >
              Dobranoc! 🌙
            </button>
          </div>
        )}
        </>
        )}
      </div>
    </div>
  );
}
