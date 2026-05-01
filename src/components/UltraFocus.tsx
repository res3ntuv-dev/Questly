"use client";

import { useState, useEffect, useRef } from "react";
import { CheckCircle2, X } from "lucide-react";
import confetti from "canvas-confetti";

interface UltraFocusProps {
  stepTitle: string;
  taskTitle: string;
  completedSteps: number;
  totalSteps: number;
  onDone: (actualSeconds?: number) => void;
  onClose: () => void;
}

export function UltraFocus({ stepTitle, taskTitle, completedSteps, totalSteps, onDone, onClose }: UltraFocusProps) {
  const [doneAnim, setDoneAnim] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    intervalRef.current = setInterval(() => setElapsed((s) => {
      const next = s + 1;
      elapsedRef.current = next;
      return next;
    }), 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  function handleDone() {
    setDoneAnim(true);
    const captured = elapsedRef.current > 0 ? elapsedRef.current : undefined;
    if (intervalRef.current) clearInterval(intervalRef.current);
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 }, colors: ["#FFE500", "#B8FF57", "#00D4FF"] });
    setTimeout(() => onDone(captured), 600);
  }

  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ backgroundColor: "#0a0a0a" }}
    >
      <button
        onClick={onClose}
        className="absolute top-5 right-5"
        style={{ background: "none", border: "none", cursor: "pointer", color: "#444" }}
        aria-label="Zamknij Ultra Focus"
      >
        <X size={24} />
      </button>

      <p className="text-xs font-black mb-10" style={{ color: "#444", letterSpacing: "0.15em" }}>
        ULTRA FOCUS · {completedSteps}/{totalSteps} kroków
      </p>

      <div
        className="text-center px-8 max-w-xl"
        style={{
          opacity: doneAnim ? 0 : 1,
          transform: doneAnim ? "scale(1.05)" : "scale(1)",
          transition: "all 0.4s ease",
        }}
      >
        <h1
          className="font-black mb-3"
          style={{
            fontSize: "clamp(1.8rem, 5vw, 3.5rem)",
            color: "#FFE500",
            lineHeight: 1.15,
          }}
        >
          {stepTitle}
        </h1>
        <p className="font-medium mb-16" style={{ color: "#333", fontSize: "0.9rem" }}>
          {taskTitle}
        </p>
      </div>

      <button
        onClick={handleDone}
        className="flex items-center gap-3 font-black text-xl rounded-2xl"
        style={{
          padding: "20px 48px",
          backgroundColor: doneAnim ? "#B8FF57" : "#FFE500",
          border: "3px solid #FFE500",
          boxShadow: "0 0 40px rgba(255,229,0,0.3)",
          cursor: "pointer",
          transition: "all 0.2s",
          color: "#000",
        }}
      >
        <CheckCircle2 size={28} strokeWidth={2.5} />
        Zrobione
      </button>

      <p className="absolute bottom-8 font-black tabular-nums" style={{ color: "#222", fontSize: "0.85rem" }}>
        {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
      </p>
    </div>
  );
}
