"use client";

import { useState } from "react";
import { X, Loader2, AlertCircle, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import { useModalA11y } from "@/hooks/useModalA11y";
import { useLanguage } from "@/lib/i18n";

type Step = { title: string; estimatedMinutes: number };

interface CrisisModeProps {
  onClose: () => void;
  onPlanCreated: (title: string, steps: Step[]) => void;
}

const TIME_OPTIONS_PL = ["30 minut", "1 godzina", "2 godziny", "3+ godziny"];
const TIME_OPTIONS_EN = ["30 minutes", "1 hour", "2 hours", "3+ hours"];

export function CrisisMode({ onClose, onPlanCreated }: CrisisModeProps) {
  const { overlayProps, containerProps } = useModalA11y({ isOpen: true, onClose, labelledById: "crisis-title" });
  const { t, lang } = useLanguage();
  const TIME_OPTIONS = lang === "en" ? TIME_OPTIONS_EN : TIME_OPTIONS_PL;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [blocking, setBlocking] = useState("");
  const [timeAvailable, setTimeAvailable] = useState(TIME_OPTIONS[2]);
  const [mustDo, setMustDo] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<Step[]>([]);
  const [aiGenerated, setAiGenerated] = useState(false);

  async function generatePlan() {
    if (!mustDo.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/crisis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocking, timeAvailable, mustDo }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setPlan(data.steps || []);
      setAiGenerated(data.aiGenerated);
      setStep(3);
    } catch {
      setPlan([]);
      setAiGenerated(false);
      setStep(3);
    } finally {
      setLoading(false);
    }
  }

  function handleAccept() {
    onPlanCreated(`🚨 ${t.crisisMustDo.replace(" 🎯", "")}: ${mustDo}`, plan);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.65)" }}
      {...overlayProps}
    >
      <div className="nb-card p-6 w-full max-w-md" style={{ backgroundColor: "#fff" }} {...containerProps}>

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "#FF6B6B", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}
            >
              <AlertCircle size={20} strokeWidth={2.5} />
            </div>
            <div>
              <h2 id="crisis-title" className="text-xl font-black leading-none">{t.crisisMode}</h2>
              <p className="text-xs font-medium" style={{ color: "#555" }}>{t.crisisStepOf.replace("{step}", String(step))}</p>
            </div>
          </div>
          <button onClick={onClose} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }} aria-label={t.close}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="w-full rounded-full mb-6" style={{ height: "8px", backgroundColor: "#f0f0f0", border: "2px solid #000" }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%`, backgroundColor: "#FF6B6B" }}
          />
        </div>

        {/* STEP 1: Co blokuje */}
        {step === 1 && (
          <>
            <p className="text-lg font-black mb-2">{t.crisisBlocking}</p>
            <p className="text-sm font-medium mb-4" style={{ color: "#555" }}>
              {t.crisisBlockingHint}
            </p>
            <input
              type="text"
              value={blocking}
              onChange={(e) => setBlocking(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && setStep(2)}
              placeholder="np. nie wiem od czego zacząć, wszystko naraz..."
              className="nb-input mb-6"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="nb-btn nb-btn-primary flex-1 justify-center"
              >
                {t.next} <ArrowRight size={18} />
              </button>
              <button
                onClick={() => { setBlocking(""); setStep(2); }}
                className="nb-btn nb-btn-ghost"
                style={{ fontSize: "0.85rem" }}
              >
                {t.skip}
              </button>
            </div>
          </>
        )}

        {/* STEP 2: Czas i co musi być */}
        {step === 2 && (
          <>
            <p className="text-lg font-black mb-4">{t.crisisTimeAvailable}</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {TIME_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setTimeAvailable(opt)}
                  className="nb-btn"
                  style={{
                    padding: "8px 16px",
                    fontSize: "0.85rem",
                    backgroundColor: timeAvailable === opt ? "#FFE500" : "#fff",
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>

            <p className="text-lg font-black mb-2">{t.crisisMustDo}</p>
            <p className="text-sm font-medium mb-3" style={{ color: "#555" }}>
              {t.crisisMustDoHint}
            </p>
            <input
              type="text"
              value={mustDo}
              onChange={(e) => setMustDo(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && mustDo.trim() && generatePlan()}
              placeholder="np. oddać projekt z matematyki"
              className="nb-input mb-6"
              autoFocus
            />
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="nb-btn nb-btn-ghost" style={{ padding: "12px 20px" }}>
                {t.back}
              </button>
              <button
                onClick={generatePlan}
                disabled={!mustDo.trim() || loading}
                className="nb-btn nb-btn-coral flex-1 justify-center"
              >
                {loading ? (
                  <><Loader2 size={18} className="animate-spin" /> {t.crisisGenerating}</>
                ) : (
                  <><Sparkles size={18} /> {t.crisisGenerate}</>
                )}
              </button>
            </div>
          </>
        )}

        {/* STEP 3: Plan */}
        {step === 3 && (
          <>
            <div className="flex items-center gap-2 mb-4">
              <p className="font-black text-lg">{t.crisisPlanTitle}</p>
              {aiGenerated && (
                <span className="nb-badge" style={{ backgroundColor: "#00D4FF", fontSize: "0.7rem" }}>
                  <Sparkles size={10} /> AI
                </span>
              )}
            </div>

            <div className="space-y-2 mb-6 max-h-64 overflow-y-auto pr-1">
              {plan.map((s, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-xl"
                  style={{ backgroundColor: "#f9f8e8", border: "2px solid #000" }}
                >
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm leading-tight">{s.title}</p>
                    <p className="text-xs font-medium mt-0.5" style={{ color: "#555" }}>⏱ {s.estimatedMinutes} min</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="nb-btn nb-btn-ghost" style={{ padding: "12px 20px" }}>
                {t.back}
              </button>
              <button
                onClick={handleAccept}
                className="nb-btn nb-btn-primary flex-1 justify-center text-lg"
                style={{ padding: "14px" }}
              >
                <CheckCircle2 size={18} /> {t.crisisStart}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
