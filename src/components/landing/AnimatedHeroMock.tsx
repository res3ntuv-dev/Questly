"use client";

import { useState, useEffect } from "react";
import { Zap, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { QuestlyLogo } from "@/components/QuestlyLogo";

const DEMO_META = [
  { time: "~20 min", xp: 30, progress: 25 },
  { time: "~15 min", xp: 25, progress: 50 },
  { time: "~25 min", xp: 40, progress: 75 },
  { time: "~10 min", xp: 20, progress: 100 },
];

export function AnimatedHeroMock() {
  const { t, lang } = useLanguage();
  const getText = (key: string) => t(key) as string;
  const stepTitles = t("demoMockup.steps") as string[];

  const DEMO_STEPS = DEMO_META.map((meta, i) => ({
    step: i + 1,
    total: DEMO_META.length,
    title: stepTitles?.[i] ?? meta.time,
    ...meta,
  }));

  const [demoStep, setDemoStep] = useState(0);
  const [doneAnim, setDoneAnim] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(() => {
      setDoneAnim(true);
      const tid = setTimeout(() => {
        setDoneAnim(false);
        setDemoStep((s) => (s + 1) % DEMO_STEPS.length);
      }, 700);
      return () => clearTimeout(tid);
    }, 2800);
    return () => clearInterval(id);
  }, [reducedMotion]);

  const current = DEMO_STEPS[demoStep];

  return (
    <div className="flex flex-col items-center gap-4 relative">
      <div
        className="nb-card p-6 w-full max-w-sm"
        style={{
          backgroundColor: "#fff",
          transform: doneAnim ? "scale(1.03)" : "scale(1)",
          transition: "transform 0.3s cubic-bezier(0.34,1.56,0.64,1)",
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <QuestlyLogo size="sm" />
          <div className="flex gap-1">
            <span className="nb-badge" style={{ backgroundColor: "#FFE500", fontSize: "0.7rem" }}><Zap size={10} /> 340 XP</span>
            <span className="nb-badge" style={{ backgroundColor: "#FF6B6B", fontSize: "0.7rem" }}>🔥 7d</span>
          </div>
        </div>

        <div
          key={demoStep}
          aria-live="polite"
          aria-atomic="true"
          style={{ animation: reducedMotion ? undefined : "fadeSlideIn 0.4s ease" }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="nb-badge" style={{ backgroundColor: "#00D4FF", fontSize: "0.75rem" }}>
              {getText("demoMockup.step")} {current.step} {getText("demoMockup.of")} {current.total}
            </span>
            <span className="nb-badge" style={{ backgroundColor: "#B8FF57", fontSize: "0.75rem" }}>
              +{current.xp} {getText("demoMockup.xp")}
            </span>
          </div>

          <h3 className="text-lg font-black mb-1">{current.title}</h3>
          <p className="text-sm font-medium mb-4" style={{ color: "#555" }}>⏱ {current.time}</p>

          <div
            className="w-full rounded-full mb-5"
            role="progressbar"
            aria-valuenow={current.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Postęp zadania"
            style={{ height: "10px", backgroundColor: "#f0f0f0", border: "2px solid #000" }}
          >
            <div
              className="rounded-full h-full"
              style={{
                width: `${current.progress}%`,
                backgroundColor: "#00D4FF",
                border: "1px solid #000",
                transition: reducedMotion ? undefined : "width 0.6s ease",
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              className="nb-btn nb-btn-primary"
              aria-label={`${getText("demoMockup.done")}: ${current.title}`}
              tabIndex={-1}
              style={{
                padding: "10px",
                transform: doneAnim ? "translate(-2px,-2px) scale(0.97)" : "",
                transition: "transform 0.15s",
              }}
            >
              <CheckCircle2 size={16} aria-hidden="true" /> {getText("demoMockup.done")}
            </button>
            <button
              className="nb-btn nb-btn-ghost"
              aria-label={getText("demoMockup.tooHard")}
              tabIndex={-1}
              style={{ padding: "10px", fontSize: "0.82rem" }}
            >
              {getText("demoMockup.tooHard")}
            </button>
          </div>
        </div>

        {doneAnim && (
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-2xl flex items-center justify-center font-black text-2xl"
            style={{ backgroundColor: "#B8FF57cc", zIndex: 5, animation: "fadeIn 0.15s ease" }}
          >
            {getText("demoMockup.xpEarned").replace("{xp}", current.xp.toString())}
          </div>
        )}
      </div>

      <div className="flex gap-2" aria-hidden="true">
        {DEMO_STEPS.map((_, i) => (
          <div
            key={i}
            style={{
              width: i === demoStep ? "20px" : "8px",
              height: "8px",
              borderRadius: "4px",
              backgroundColor: i === demoStep ? "#000" : "#ccc",
              border: "1.5px solid #000",
              transition: reducedMotion ? undefined : "all 0.3s ease",
            }}
          />
        ))}
      </div>
    </div>
  );
}
