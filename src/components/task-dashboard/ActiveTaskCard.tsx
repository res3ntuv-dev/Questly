"use client";

import { useState, useEffect, useRef } from "react";
import type { Task, Step } from "@/types/entities";
import { Loader2, CheckCircle2, SkipForward, Pencil, Check, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface ActiveTaskCardProps {
  task: Task;
  currentStep: Step | undefined;
  completedSteps: number;
  totalSteps: number;
  xpPop: number | null;
  timeCompare: { actual: number; estimated: number | null } | null;
  onStepDone: (taskId: string, stepId: string, estimatedMinutes?: number | null, actualSeconds?: number) => void;
  onStepSkip: (stepId: string) => void;
  onSubstep: (stepId: string) => void;
  onEditTask?: (taskId: string, data: { title?: string; priority?: string; dueDate?: string | null }) => Promise<void>;
}

export function ActiveTaskCard({
  task,
  currentStep,
  completedSteps,
  totalSteps,
  xpPop,
  timeCompare,
  onStepDone,
  onStepSkip,
  onSubstep,
  onEditTask,
}: ActiveTaskCardProps) {
  const { t } = useLanguage();
  const [stepSeconds, setStepSeconds] = useState(0);
  const [splitting, setSplitting] = useState(false);
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editPriority, setEditPriority] = useState<"LOW" | "NORMAL" | "HIGH" | "URGENT">(task.priority ?? "NORMAL");
  const [editDueDate, setEditDueDate] = useState(task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "");
  const [saving, setSaving] = useState(false);

  const handleEditSave = async () => {
    if (!onEditTask || !editTitle.trim()) return;
    setSaving(true);
    await onEditTask(task.id, {
      title: editTitle.trim(),
      priority: editPriority,
      dueDate: editDueDate || null,
    });
    setSaving(false);
    setEditing(false);
  };

  // Track time spent on current step
  useEffect(() => {
    setStepSeconds(0);
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    if (currentStep) {
      stepTimerRef.current = setInterval(() => setStepSeconds((s) => s + 1), 1000);
    }
    return () => {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    };
  }, [currentStep?.id]);

  const handleDone = () => {
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    onStepDone(task.id, currentStep!.id, currentStep!.estimatedMinutes, stepSeconds);
  };

  const handleSubstep = async () => {
    if (!currentStep) return;
    setSplitting(true);
    await onSubstep(currentStep.id);
    setSplitting(false);
  };

  const stepMins = Math.floor(stepSeconds / 60);
  const stepSecs = stepSeconds % 60;
  const overTime = currentStep?.estimatedMinutes !== null && stepSeconds > (currentStep?.estimatedMinutes ?? 0) * 60;

  // Calculate days left for deadline
  const getDeadlineInfo = () => {
    if (!task.dueDate) return null;
    const due = new Date(task.dueDate);
    const now = new Date();
    const daysLeft = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const color = daysLeft <= 0 ? "#FF6B6B" : daysLeft <= 1 ? "#FFB347" : daysLeft <= 3 ? "#FFE500" : "#e0e0e0";
    const label = daysLeft <= 0 ? "⏰ Termin minął!" : daysLeft === 1 ? "⚠️ Jutro deadline" : `📅 Za ${daysLeft} dni`;
    return { color, label, dateStr: due.toLocaleDateString("pl-PL", { day: "numeric", month: "short" }) };
  };

  const deadline = getDeadlineInfo();

  return (
    <div className="relative">
      {/* XP Pop */}
      {xpPop && (
        <div
          className="absolute -top-8 left-1/2 -translate-x-1/2 font-black text-2xl z-10 pointer-events-none"
          style={{ color: "#B8FF57", textShadow: "2px 2px 0px #000", animation: "fadeUp 1.5s forwards" }}
        >
          +{xpPop} XP!
        </div>
      )}

      {/* Time compare toast */}
      {timeCompare && (
        <div
          className="absolute -top-8 right-0 font-black text-xs z-10 pointer-events-none px-2 py-1 rounded"
          style={{
            backgroundColor: timeCompare.estimated && timeCompare.actual <= timeCompare.estimated ? "#B8FF57" : "#FFE500",
            border: "2px solid #000",
            boxShadow: "2px 2px 0px #000",
            animation: "fadeUp 4s forwards",
          }}
        >
          {timeCompare.actual === 0 ? "< 1 min" : `${timeCompare.actual} min`}
          {timeCompare.estimated ? ` / ${timeCompare.estimated} min` : ""}
          {timeCompare.estimated && timeCompare.actual <= timeCompare.estimated ? " ✓" : ""}
        </div>
      )}

      {/* Task header */}
      <div className="nb-card p-5 mb-4" style={{ backgroundColor: "#fff" }}>
        <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
          <span className="nb-badge" style={{ backgroundColor: "#00D4FF" }}>
            {completedSteps}/{totalSteps} kroków
          </span>
          {task.tags?.[0] && (
            <span className="nb-badge" style={{ backgroundColor: "#FFE500", fontSize: "0.65rem" }}>
              #{task.tags[0]}
            </span>
          )}
          <div className="flex items-center gap-1 flex-1 justify-end">
            {editing ? (
              <div className="flex flex-col gap-1 w-full">
                <input
                  className="nb-input text-sm font-bold"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleEditSave(); if (e.key === "Escape") setEditing(false); }}
                  autoFocus
                  style={{ fontSize: "0.85rem" }}
                />
                <div className="flex gap-1">
                  <select
                    className="nb-input text-xs flex-1"
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as "LOW" | "NORMAL" | "HIGH" | "URGENT")}
                    style={{ fontSize: "0.75rem", padding: "4px 6px" }}
                  >
                    <option value="URGENT">⚠️ Pilne</option>
                    <option value="HIGH">🔴 Wysoki</option>
                    <option value="NORMAL">🔵 Normalny</option>
                    <option value="LOW">⚪ Niski</option>
                  </select>
                  <input
                    type="date"
                    className="nb-input text-xs flex-1"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    style={{ fontSize: "0.75rem", padding: "4px 6px" }}
                  />
                </div>
                <div className="flex gap-1">
                  <button onClick={handleEditSave} disabled={saving} className="nb-btn nb-btn-primary flex-1" style={{ padding: "4px 8px", fontSize: "0.75rem" }}>
                    {saving ? <Loader2 size={12} className="animate-spin" /> : <><Check size={12} /> Zapisz</>}
                  </button>
                  <button onClick={() => setEditing(false)} className="nb-btn nb-btn-ghost" style={{ padding: "4px 8px" }}>
                    <X size={12} />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <span className="text-sm font-bold" style={{ color: "#555" }}>{task.title}</span>
                {onEditTask && (
                  <button
                    onClick={() => { setEditTitle(task.title); setEditing(true); }}
                    className="opacity-40 hover:opacity-100 transition-opacity"
                    title="Edytuj zadanie"
                    style={{ padding: "2px" }}
                  >
                    <Pencil size={12} />
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {deadline && (
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <div
              className="nb-badge"
              style={{ backgroundColor: deadline.color, border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
            >
              {deadline.label} — {deadline.dateStr}
            </div>
          </div>
        )}
      </div>

      {/* Current Step */}
      {currentStep ? (
        <div
          className="nb-card p-6 mb-6"
          style={{ backgroundColor: "#FFE500", borderWidth: "4px", position: "relative" }}
        >
          <p className="font-black text-sm mb-3" style={{ color: "#000", letterSpacing: "0.05em" }}>
            {t.doNow}
          </p>
          <h2 className="font-black text-xl mb-4 leading-tight">{currentStep.title}</h2>

          {currentStep.estimatedMinutes && (
            <p className="text-sm font-bold mb-4" style={{ color: "#333" }}>
              ⏱ ~{currentStep.estimatedMinutes} min
            </p>
          )}

          {/* Live timer */}
          <div className="flex items-center gap-2 mb-4">
            <span
              className="font-black text-lg tabular-nums"
              style={{ color: overTime ? "#FF6B6B" : "#000" }}
            >
              ⏱ {String(stepMins).padStart(2, "0")}:{String(stepSecs).padStart(2, "0")}
            </span>
            {overTime && <span className="text-xs font-black" style={{ color: "#FF6B6B" }}>{t.timeExceeded}</span>}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleDone}
              className="nb-btn nb-btn-primary flex-1 justify-center"
              style={{ padding: "14px", fontSize: "1.1rem" }}
            >
              <CheckCircle2 size={22} /> {t.done} <span className="text-xs opacity-60 ml-1">[D]</span>
            </button>
            <button
              onClick={() => onStepSkip(currentStep.id)}
              className="nb-btn"
              style={{ padding: "14px 20px", backgroundColor: "#FF6B6B", color: "#fff" }}
            >
              <SkipForward size={18} /> <span className="text-xs ml-1">[S]</span>
            </button>
            <button
              onClick={handleSubstep}
              disabled={splitting}
              className="nb-btn nb-btn-ghost text-xs"
              style={{ padding: "14px 16px" }}
            >
              {splitting ? <Loader2 size={16} className="animate-spin" /> : t.splitStep}
            </button>
          </div>
        </div>
      ) : (
        <div className="nb-card p-8 text-center" style={{ backgroundColor: "#B8FF57" }}>
          <div className="text-4xl mb-3">🎉</div>
          <h3 className="text-xl font-black mb-2">{t.allStepsComplete}</h3>
          <p className="font-medium">{t.allDone}</p>
        </div>
      )}
    </div>
  );
}
