"use client";

import { useState } from "react";
import { X, Sparkles, Loader2, Clock, Flame, AlertCircle } from "lucide-react";

type PlanItem = {
  id: string;
  title: string;
  priority: string;
  dueDate: string | null;
  pendingSteps: number;
  estimatedMinutes: number;
  reason: string;
  slot: "rano" | "południe" | "wieczór";
};

interface AIDailyPlanProps {
  onClose: () => void;
  onSelectTask?: (taskId: string) => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  URGENT: "#FF6B6B",
  HIGH: "#FFB347",
  NORMAL: "#00D4FF",
  LOW: "#e0e0e0",
};

const PRIORITY_LABELS: Record<string, string> = {
  URGENT: "🚨 Pilne",
  HIGH: "↑ Wysoki",
  NORMAL: "Normalny",
  LOW: "↓ Niski",
};

const SLOT_ICONS: Record<string, string> = {
  rano: "🌅",
  południe: "☀️",
  wieczór: "🌙",
};

export function AIDailyPlan({ onClose, onSelectTask }: AIDailyPlanProps) {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<PlanItem[] | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activating, setActivating] = useState<string | null>(null);
  const [preferredSlot, setPreferredSlot] = useState<"rano" | "południe" | "wieczór" | "">("")

  async function handleSelectTask(taskId: string) {
    if (activating) return;
    setActivating(taskId);
    try {
      await fetch(`/api/tasks/queue/${taskId}/activate`, { method: "POST" });
    } catch {
      // silent — task may already be active
    } finally {
      setActivating(null);
    }
    onSelectTask?.(taskId);
    onClose();
  }

  async function fetchPlan() {
    setLoading(true);
    setError(null);
    try {
      const body = preferredSlot ? JSON.stringify({ preferredSlot }) : undefined;
      const res = await fetch("/api/ai-daily-plan", {
        method: "POST",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body,
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setPlan(data.plan);
      setTip(data.tip ?? null);
    } catch {
      setError("Błąd połączenia z AI.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="nb-card p-6 w-full max-w-lg" style={{ backgroundColor: "#fff", maxHeight: "90vh", overflowY: "auto" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Sparkles size={20} strokeWidth={2.5} />
            <h3 className="text-xl font-black">Plan dnia AI</h3>
          </div>
          <button onClick={onClose} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }}>
            <X size={18} />
          </button>
        </div>

        {!plan && !loading && (
          <div className="text-center py-6">
            <div className="text-5xl mb-4">🧠</div>
            <p className="font-medium mb-5" style={{ color: "#555" }}>
              AI przeanalizuje Twoje zadania i ułoży optymalny plan dnia — biorąc pod uwagę priorytety, deadliny i Twój poziom energii ADHD.
            </p>

            {/* Preferred slot picker */}
            <div className="mb-5">
              <p className="font-black text-sm mb-2" style={{ color: "#333" }}>Kiedy zaczynasz pracę?</p>
              <div className="flex gap-2 justify-center">
                {(["rano", "południe", "wieczór"] as const).map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setPreferredSlot(preferredSlot === slot ? "" : slot)}
                    className="nb-badge cursor-pointer font-black"
                    style={{
                      backgroundColor: preferredSlot === slot ? "#FFE500" : "#e0e0e0",
                      border: `2px solid ${preferredSlot === slot ? "#000" : "transparent"}`,
                      fontSize: "0.8rem", padding: "6px 14px",
                    }}
                  >
                    {SLOT_ICONS[slot]} {slot}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={fetchPlan}
              className="nb-btn nb-btn-primary w-full justify-center"
              style={{ padding: "14px", fontSize: "1rem" }}
            >
              <Sparkles size={18} /> Zaplanuj mój dzień
            </button>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center py-10 gap-3">
            <Loader2 size={36} className="animate-spin" />
            <p className="font-bold" style={{ color: "#555" }}>AI analizuje Twoje zadania…</p>
          </div>
        )}

        {error && (
          <div
            className="flex items-center gap-2 p-4 rounded-xl mb-4"
            style={{ backgroundColor: "#FFF0F0", border: "2px solid #FF6B6B" }}
          >
            <AlertCircle size={18} style={{ color: "#FF6B6B" }} />
            <p className="font-bold text-sm">{error}</p>
          </div>
        )}

        {plan && (
          <>
            {tip && (
              <div
                className="p-4 rounded-xl mb-5"
                style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "3px 3px 0px #000" }}
              >
                <p className="font-black text-sm">💡 {tip}</p>
              </div>
            )}

            {plan.length === 0 ? (
              <p className="text-center font-medium py-6" style={{ color: "#555" }}>
                Brak aktywnych zadań do zaplanowania!
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {[...plan].sort((a, b) => {
                  const hour = new Date().getHours();
                  const currentSlot = hour < 12 ? "rano" : hour < 17 ? "południe" : "wieczór";
                  const slotOrder: Record<string, number> = { "rano": 0, "południe": 1, "wieczór": 2 };
                  const aScore = a.slot === currentSlot ? -1 : (slotOrder[a.slot] ?? 99);
                  const bScore = b.slot === currentSlot ? -1 : (slotOrder[b.slot] ?? 99);
                  return aScore - bScore;
                }).map((item, idx) => (
                  <div
                    key={item.id}
                    className="nb-card p-4"
                    style={{ backgroundColor: "#f9f8e8" }}
                  >
                    <div className="flex items-start gap-3 flex-wrap">
                      {/* Number */}
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm flex-shrink-0"
                        style={{ backgroundColor: "#FFE500", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
                      >
                        {idx + 1}
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Title */}
                        <h4 className="font-black text-base leading-tight mb-1">{item.title}</h4>

                        {/* Reason */}
                        <p className="text-xs font-medium mb-2" style={{ color: "#777" }}>
                          ✦ {item.reason}
                        </p>

                        {/* Badges */}
                        <div className="flex flex-wrap gap-1.5">
                          <span
                            className="nb-badge text-xs"
                            style={{ backgroundColor: PRIORITY_COLORS[item.priority] ?? "#e0e0e0", fontSize: "0.65rem" }}
                          >
                            {PRIORITY_LABELS[item.priority] ?? item.priority}
                          </span>

                          {item.dueDate && (() => {
                            const daysLeft = Math.ceil((new Date(item.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                            const color = daysLeft <= 0 ? "#FF6B6B" : daysLeft <= 1 ? "#FFB347" : daysLeft <= 3 ? "#FFE500" : "#e0e0e0";
                            return (
                              <span className="nb-badge" style={{ backgroundColor: color, fontSize: "0.65rem" }}>
                                <Flame size={10} />
                                {daysLeft <= 0 ? "Dziś!" : daysLeft === 1 ? "Jutro" : `za ${daysLeft}d`}
                              </span>
                            );
                          })()}

                          {item.estimatedMinutes > 0 && (
                            <span className="nb-badge" style={{ backgroundColor: "#e0e0e0", fontSize: "0.65rem" }}>
                              <Clock size={10} /> ~{item.estimatedMinutes}min
                            </span>
                          )}

                          {item.pendingSteps > 0 && (
                            <span className="nb-badge" style={{ backgroundColor: "#e0e0e0", fontSize: "0.65rem" }}>
                              {item.pendingSteps} kroków
                            </span>
                          )}

                          <span className="nb-badge" style={{ backgroundColor: "#e8f0ff", fontSize: "0.65rem" }}>
                            {SLOT_ICONS[item.slot]} {item.slot}
                          </span>
                        </div>
                      </div>

                      {onSelectTask !== undefined && (
                        <button
                          onClick={() => handleSelectTask(item.id)}
                          disabled={activating === item.id}
                          className="nb-btn nb-btn-primary w-full justify-center mt-3"
                          style={{ padding: "8px 14px", fontSize: "0.85rem" }}
                        >
                          {activating === item.id
                            ? <Loader2 size={14} className="animate-spin" />
                            : "▶ Zacznij to zadanie"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3 mt-5">
              <button
                onClick={fetchPlan}
                className="nb-btn nb-btn-ghost flex-1 justify-center"
              >
                <Sparkles size={16} /> Generuj ponownie
              </button>
              <button
                onClick={onClose}
                className="nb-btn nb-btn-dark flex-1 justify-center"
              >
                Rozumiem, zaczynam!
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
