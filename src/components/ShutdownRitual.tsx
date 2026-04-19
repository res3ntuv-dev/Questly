"use client";

import { useState, useEffect } from "react";
import { X, CheckCircle2, Moon, RotateCcw, Loader2, Send } from "lucide-react";
import confetti from "canvas-confetti";

interface TaskSummary {
  id: string;
  title: string;
  status: string;
}

interface ShutdownRitualProps {
  onClose: () => void;
}

export function ShutdownRitual({ onClose }: ShutdownRitualProps) {
  const [step, setStep] = useState<"review" | "carried" | "wins" | "done">("review");
  const [tasks, setTasks] = useState<TaskSummary[]>([]);
  const [carriedOver, setCarriedOver] = useState<string[]>([]);
  const [wins, setWins] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/tasks/today-summary")
      .then((r) => r.ok ? r.json() : [])
      .then((data) => {
        setTasks(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleComplete() {
    setSubmitting(true);
    await fetch("/api/user/shutdown", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carriedOver, wins }),
    });
    setSubmitting(false);
    setStep("done");
    confetti({ particleCount: 60, spread: 50, origin: { y: 0.6 }, colors: ["#B8FF57", "#00D4FF", "#FFE500"] });
  }

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
        <div className="nb-card p-8 flex items-center gap-3">
          <Loader2 size={24} className="animate-spin" />
          <span className="font-bold">Ładowanie podsumowania...</span>
        </div>
      </div>
    );
  }

  const doneCount = tasks.filter((t) => t.status === "DONE").length;
  const pendingCount = tasks.filter((t) => t.status === "PENDING" || t.status === "IN_PROGRESS").length;
  const skippedCount = tasks.filter((t) => t.status === "SKIPPED").length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.65)" }}>
      <div className="nb-card p-6 w-full max-w-md" style={{ backgroundColor: "#fff" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: "#B8FF57", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}>
              <Moon size={20} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-xl font-black leading-none">Shutdown Ritual</h2>
              <p className="text-xs font-medium" style={{ color: "#555" }}>Zamknij dzień z głową</p>
            </div>
          </div>
          <button onClick={onClose} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }}>
            <X size={18} />
          </button>
        </div>

        {/* Progress */}
        <div className="w-full rounded-full mb-6" style={{ height: "8px", backgroundColor: "#f0f0f0", border: "2px solid #000" }}>
          <div className="h-full rounded-full transition-all duration-300" style={{ width: step === "review" ? "25%" : step === "carried" ? "50%" : step === "wins" ? "75%" : "100%", backgroundColor: "#B8FF57" }} />
        </div>

        {/* STEP 1: Review */}
        {step === "review" && (
          <>
            <h3 className="font-black text-lg mb-4">Podsumowanie dnia 📊</h3>
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="nb-card p-3 text-center" style={{ backgroundColor: "#B8FF57" }}>
                <p className="text-2xl font-black">{doneCount}</p>
                <p className="text-xs font-bold">Zrobione</p>
              </div>
              <div className="nb-card p-3 text-center" style={{ backgroundColor: "#FFE500" }}>
                <p className="text-2xl font-black">{pendingCount}</p>
                <p className="text-xs font-bold">Niezrobione</p>
              </div>
              <div className="nb-card p-3 text-center" style={{ backgroundColor: "#e0e0e0" }}>
                <p className="text-2xl font-black">{skippedCount}</p>
                <p className="text-xs font-bold">Pominięte</p>
              </div>
            </div>
            <button onClick={() => setStep("carried")} className="nb-btn nb-btn-primary w-full justify-center" style={{ padding: "14px" }}>
              Dalej <RotateCcw size={18} />
            </button>
          </>
        )}

        {/* STEP 2: Carry over */}
        {step === "carried" && (
          <>
            <h3 className="font-black text-lg mb-2">Co przenosisz na jutro? 🔄</h3>
            <p className="text-sm font-medium mb-4" style={{ color: "#555" }}>
              Wybierz zadania, które chcesz zachować na jutro (opcjonalne):
            </p>
            <div className="space-y-2 mb-6 max-h-48 overflow-y-auto">
              {tasks.filter((t) => t.status !== "DONE").length === 0 ? (
                <p className="text-sm font-medium text-center py-4" style={{ color: "#888" }}>
                  Wszystko zrobione! 🎉
                </p>
              ) : (
                tasks.filter((t) => t.status !== "DONE").map((task) => (
                  <button
                    key={task.id}
                    onClick={() => setCarriedOver((prev) =>
                      prev.includes(task.id) ? prev.filter((id) => id !== task.id) : [...prev, task.id]
                    )}
                    className="w-full nb-card p-3 flex items-center gap-3 text-left"
                    style={{
                      backgroundColor: carriedOver.includes(task.id) ? "#FFE500" : "#f9f8e8",
                      border: carriedOver.includes(task.id) ? "2px solid #000" : "2px solid #ccc",
                    }}
                  >
                    <CheckCircle2 size={18} style={{ color: carriedOver.includes(task.id) ? "#000" : "#ccc" }} />
                    <span className="text-sm font-bold">{task.title}</span>
                  </button>
                ))
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep("review")} className="nb-btn nb-btn-ghost">Wróć</button>
              <button onClick={() => setStep("wins")} className="nb-btn nb-btn-primary flex-1 justify-center" style={{ padding: "14px" }}>
                Dalej
              </button>
            </div>
          </>
        )}

        {/* STEP 3: Wins */}
        {step === "wins" && (
          <>
            <h3 className="font-black text-lg mb-2">Co dziś wygrałeś? 🏆</h3>
            <p className="text-sm font-medium mb-4" style={{ color: "#555" }}>
              Zapisz jedną rzecz, którą dziś osiągnąłeś:
            </p>
            <textarea
              value={wins}
              onChange={(e) => setWins(e.target.value)}
              placeholder="np. Skończyłem prezentację, miałem super fokus, pomogłem koledze..."
              rows={4}
              className="nb-input w-full mb-6"
              style={{ resize: "none" }}
              maxLength={300}
            />
            <div className="flex gap-3">
              <button onClick={() => setStep("carried")} className="nb-btn nb-btn-ghost">Wróć</button>
              <button
                onClick={handleComplete}
                disabled={submitting}
                className="nb-btn nb-btn-primary flex-1 justify-center"
                style={{ padding: "14px", backgroundColor: "#B8FF57" }}
              >
                {submitting ? <Loader2 size={18} className="animate-spin" /> : <>Zamknij dzień! 🌙</>}
              </button>
            </div>
          </>
        )}

        {/* STEP 4: Done */}
        {step === "done" && (
          <div className="text-center py-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: "#B8FF57", border: "3px solid #000", boxShadow: "3px 3px 0px #000" }}>
              <CheckCircle2 size={32} />
            </div>
            <h3 className="font-black text-xl mb-2">Dzień zamknięty!</h3>
            <p className="font-medium" style={{ color: "#555" }}>
              Odpocznij. Jutro nowa przygoda. 🌙
            </p>
            <button onClick={onClose} className="nb-btn mt-6" style={{ backgroundColor: "#FFE500" }}>
              Dobranoc
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
