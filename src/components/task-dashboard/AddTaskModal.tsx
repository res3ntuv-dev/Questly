"use client";

import { useState, useEffect, useRef } from "react";
import { X, Loader2, Sparkles, CheckCircle2, Plus, Trash2 } from "lucide-react";
import type { Project, Priority } from "@/types/entities";
import { TASK_TEMPLATES } from "@/lib/task-templates";
import { KofiBanner } from "@/components/KofiBanner";
import { useModalA11y } from "@/hooks/useModalA11y";

const MOODS = [
  { value: "great", emoji: "🔥", label: "Na maksa" },
  { value: "ok", emoji: "😐", label: "Średnio" },
  { value: "bad", emoji: "😔", label: "Słabo" },
];

const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: "LOW", label: "Niski", color: "#e0e0e0" },
  { value: "NORMAL", label: "Normalny", color: "#FFE500" },
  { value: "HIGH", label: "Wysoki", color: "#FFB347" },
  { value: "URGENT", label: "Pilny", color: "#FF6B6B" },
];

interface AddTaskModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    mood: "great" | "ok" | "bad";
    dueDate?: string;
    priority?: Priority;
    projectId?: string;
    steps?: { title: string; estimatedMinutes: number }[];
    tag?: string;
    queue?: boolean;
    recurringRule?: string;
  }) => void;
  onDecompose: (title: string, mood: "great" | "ok" | "bad", dueDate?: string) => Promise<{
    steps: { title: string; estimatedMinutes: number }[];
    tag: string | null;
  } | null>;
  limitError: string | null;
  loading: boolean;
}

export function AddTaskModal({
  open,
  onClose,
  onSubmit,
  onDecompose,
  limitError,
  loading,
}: AddTaskModalProps) {
  const { overlayProps, containerProps } = useModalA11y({ isOpen: open, onClose, labelledById: "addtask-title" });
  const [step, setStep] = useState<"input" | "preview">("input");
  const [title, setTitle] = useState("");
  const [mood, setMood] = useState<"great" | "ok" | "bad">("ok");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [decomposing, setDecomposing] = useState(false);
  const [previewSteps, setPreviewSteps] = useState<{ title: string; estimatedMinutes: number }[]>([]);
  const [editingStep, setEditingStep] = useState<number | null>(null);
  const [previewTag, setPreviewTag] = useState<string | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [recurringRule, setRecurringRule] = useState("");
  const [newStepTitle, setNewStepTitle] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setStep("input");
      setTitle("");
      setDueDate("");
      setPriority(null);
      setProjectId(null);
      setPreviewSteps([]);
      setPreviewTag(null);
      setRecurringRule("");
      setNewStepTitle("");
      setTimeout(() => inputRef.current?.focus(), 100);

      // Fetch projects
      fetch("/api/projects")
        .then((r) => (r.ok ? r.json() : []))
        .then(setProjects)
        .catch(() => setProjects([]));
    }
  }, [open]);

  const handleDecompose = async () => {
    if (!title.trim()) return;
    setDecomposing(true);
    const result = await onDecompose(title.trim(), mood, dueDate || undefined);
    if (result) {
      setPreviewSteps(result.steps);
      setPreviewTag(result.tag);
      setStep("preview");
    }
    setDecomposing(false);
  };

  const handleSubmit = (queue?: boolean) => {
    onSubmit({
      title: title.trim(),
      mood,
      dueDate: dueDate || undefined,
      priority: priority || undefined,
      projectId: projectId || undefined,
      steps: previewSteps.length > 0 ? previewSteps : undefined,
      tag: previewTag || undefined,
      queue: queue ?? false,
      recurringRule: recurringRule || undefined,
    });
  };

  const handleAddStep = () => {
    if (!newStepTitle.trim()) return;
    setPreviewSteps((prev) => [...prev, { title: newStepTitle.trim(), estimatedMinutes: 15 }]);
    setNewStepTitle("");
  };

  const handleRemoveStep = (i: number) => {
    setPreviewSteps((prev) => prev.filter((_, idx) => idx !== i));
  };

  const handleTemplateSelect = (templateTitle: string) => {
    setTitle(templateTitle);
    setShowTemplates(false);
    inputRef.current?.focus();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      {...overlayProps}
    >
      <div
        className="nb-card p-6 w-full max-w-md"
        style={{ backgroundColor: "#fff" }}
        {...containerProps}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}
            >
              {step === "input" ? <span className="text-xl">➕</span> : <Sparkles size={20} />}
            </div>
            <div>
              <h2 id="addtask-title" className="text-xl font-black leading-none">
                {step === "input" ? "Nowe zadanie" : "AI wygenerowało kroki"}
              </h2>
              <p className="text-xs font-medium" style={{ color: "#555" }}>
                {step === "input" ? "Krok 1: Opisz zadanie" : "Krok 2: Sprawdź i dodaj"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }} aria-label="Zamknij">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Error */}
        {limitError && (
          <div className="mb-4">
            {limitError.toLowerCase().includes("ko-fi") ? (
              <KofiBanner variant="modal" message={limitError} />
            ) : (
              <div
                className="p-3 rounded-lg font-bold text-sm"
                style={{ backgroundColor: "#FF6B6B", color: "#fff", border: "2px solid #000" }}
              >
                {limitError}
              </div>
            )}
          </div>
        )}

        {/* Step 1: Input */}
        {step === "input" && (
          <>
            {/* Mood selector */}
            <p className="font-bold text-sm mb-3">Jak się czujesz?</p>
            <div className="flex gap-2 mb-5">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMood(m.value as "great" | "ok" | "bad")}
                  aria-pressed={mood === m.value}
                  className="flex-1 flex flex-col items-center gap-1 p-3 rounded-xl transition-all"
                  style={{
                    border: `3px solid ${mood === m.value ? "#000" : "#e0e0e0"}`,
                    backgroundColor: mood === m.value ? "#FFE500" : "#fff",
                    boxShadow: mood === m.value ? "3px 3px 0px #000" : "none",
                  }}
                >
                  <span className="text-2xl">{m.emoji}</span>
                  <span className="text-xs font-bold">{m.label}</span>
                </button>
              ))}
            </div>

            {/* Title input */}
            <label className="block font-bold mb-2 text-sm">Nazwa zadania</label>
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && title.trim() && handleDecompose()}
              placeholder="np. Napisać raport, Przygotować prezentację..."
              className="nb-input mb-4"
              disabled={decomposing}
            />

            {/* Templates */}
            <div className="mb-4">
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="text-xs font-bold underline"
                style={{ color: "#555" }}
              >
                {showTemplates ? "Ukryj szablony" : "Użyj szablonu"}
              </button>
              {showTemplates && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {TASK_TEMPLATES.slice(0, 6).map((t) => (
                    <button
                      key={t.title}
                      onClick={() => handleTemplateSelect(t.title)}
                      className="nb-badge cursor-pointer text-xs"
                      style={{ backgroundColor: "#FFE500" }}
                    >
                      {t.emoji} {t.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Due date */}
            <label className="block font-bold mb-2 text-sm">Termin (opcjonalnie)</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="nb-input mb-4"
            />

            {/* Priority */}
            <label className="block font-bold mb-2 text-sm">Priorytet</label>
            <div className="flex gap-2 mb-5 flex-wrap">
              {PRIORITIES.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPriority(p.value === priority ? null : p.value)}
                  className="nb-badge text-xs"
                  style={{
                    backgroundColor: priority === p.value ? p.color : "#e0e0e0",
                    border: `2px solid ${priority === p.value ? "#000" : "transparent"}`,
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Project */}
            {projects.length > 0 && (
              <>
                <label className="block font-bold mb-2 text-sm">Projekt</label>
                <select
                  value={projectId || ""}
                  onChange={(e) => setProjectId(e.target.value || null)}
                  className="nb-input mb-5"
                >
                  <option value="">Bez projektu</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </>
            )}

            {/* Recurring rule */}
            <label className="block font-bold mb-2 text-sm">Powtarzanie</label>
            <select
              value={recurringRule}
              onChange={(e) => setRecurringRule(e.target.value)}
              className="nb-input mb-5"
            >
              <option value="">Jednorazowe</option>
              <option value="daily">Codziennie</option>
              <option value="weekdays">Dni robocze (pon–pt)</option>
              <option value="weekly">Co tydzień</option>
              <option value="monthly">Co miesiąc</option>
            </select>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => onSubmit({ title: title.trim(), mood, dueDate: dueDate || undefined, priority: priority || undefined, recurringRule: recurringRule || undefined, queue: false })}
                disabled={!title.trim() || decomposing || loading}
                className="nb-btn nb-btn-ghost flex-1"
              >
                Dodaj bez AI
              </button>
              <button
                onClick={handleDecompose}
                disabled={!title.trim() || decomposing || loading}
                className="nb-btn nb-btn-primary flex-1 justify-center"
              >
                {decomposing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> AI analizuje...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} /> Rozbij na kroki
                  </>
                )}
              </button>
            </div>
          </>
        )}

        {/* Step 2: Preview */}
        {step === "preview" && (
          <>
            <p className="font-bold mb-3">
              Zadanie: <span className="font-medium" style={{ color: "#555" }}>{title}</span>
            </p>
            {previewTag && (
              <span
                className="nb-badge mb-3 inline-block"
                style={{ backgroundColor: "#00D4FF", fontSize: "0.75rem" }}
              >
                #{previewTag}
              </span>
            )}

            <div className="space-y-2 mb-5 max-h-60 overflow-y-auto">
              {previewSteps.map((s, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ backgroundColor: "#f9f8e8", border: "2px solid #000" }}
                >
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0"
                    style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}
                  >
                    {i + 1}
                  </span>
                  <button
                    onClick={() => handleRemoveStep(i)}
                    className="ml-auto flex-shrink-0"
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#FF6B6B", padding: "2px 4px" }}
                    title="Usuń krok"
                    aria-label={`Usuń krok ${i + 1}`}
                  >
                    <Trash2 size={14} />
                  </button>
                  {editingStep === i ? (
                    <div className="flex-1 flex flex-col gap-1">
                      <input
                        autoFocus
                        className="nb-input"
                        style={{ padding: "4px 8px", fontSize: "0.875rem" }}
                        value={s.title}
                        onChange={(e) => setPreviewSteps((prev) => prev.map((step, idx) => idx === i ? { ...step, title: e.target.value } : step))}
                        onKeyDown={(e) => { if (e.key === "Enter" || e.key === "Escape") setEditingStep(null); }}
                        onBlur={() => setEditingStep(null)}
                      />
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold" style={{ color: "#555" }}>~</span>
                        <input
                          type="number"
                          min={1}
                          max={240}
                          className="nb-input"
                          style={{ padding: "2px 6px", fontSize: "0.8rem", width: "64px" }}
                          value={s.estimatedMinutes}
                          onChange={(e) => setPreviewSteps((prev) => prev.map((step, idx) => idx === i ? { ...step, estimatedMinutes: Math.max(1, Number(e.target.value)) } : step))}
                          onBlur={() => setEditingStep(null)}
                        />
                        <span className="text-xs font-bold" style={{ color: "#555" }}>min</span>
                      </div>
                    </div>
                  ) : (
                    <button
                      className="flex-1 text-left"
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                      onClick={() => setEditingStep(i)}
                      title="Kliknij aby edytować"
                    >
                      <p className="font-bold text-sm">{s.title}</p>
                      <p className="text-xs" style={{ color: "#555" }}>~{s.estimatedMinutes} min ✏️</p>
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add step manually */}
            <div className="flex gap-2 mb-4">
              <input
                className="nb-input flex-1"
                placeholder="Dodaj krok ręcznie…"
                value={newStepTitle}
                onChange={(e) => setNewStepTitle(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddStep(); } }}
                style={{ fontSize: "0.85rem" }}
              />
              <button
                onClick={handleAddStep}
                disabled={!newStepTitle.trim()}
                className="nb-btn nb-btn-ghost"
                style={{ padding: "8px 12px" }}
                title="Dodaj krok"
              >
                <Plus size={16} />
              </button>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep("input")} className="nb-btn nb-btn-ghost">
                Wróć
              </button>
              <button
                onClick={() => handleSubmit(true)}
                disabled={loading}
                className="nb-btn nb-btn-ghost flex-1 justify-center"
                title="Dodaj do kolejki — zaczniesz kiedy będziesz gotowy"
              >
                Na później
              </button>
              <button
                onClick={() => handleSubmit(false)}
                disabled={loading}
                className="nb-btn nb-btn-primary justify-center text-lg"
                style={{ flex: 2 }}
              >
                {loading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 size={20} /> Dodaj
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
