"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronRight, CheckCircle2, SkipForward, Zap, Brain, Timer } from "lucide-react";
import confetti from "canvas-confetti";

type Step = {
  id: string;
  title: string;
  status: string;
  estimatedMinutes: number | null;
};

type Task = {
  id: string;
  title: string;
  subtasks: Step[];
};

interface BrainModeProps {
  tasks: Task[];
  onStepDone: (taskId: string, stepId: string, actualSeconds?: number) => Promise<void>;
  onStepSkip: (stepId: string) => Promise<void>;
  onClose: () => void;
}

export function BrainMode({ tasks, onStepDone, onStepSkip, onClose }: BrainModeProps) {
  const [taskIdx, setTaskIdx] = useState(0);
  const [breathePhase, setBreathePhase] = useState<"in" | "hold" | "out" | null>(null);
  const [breatheCount, setBreatheCount] = useState(0);
  const [done, setDone] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [sessionDone, setSessionDone] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedRef = useRef(0);

  const activeTasks = tasks.filter(
    (t) => t.subtasks.some((s) => s.status === "PENDING")
  );

  const currentTask = activeTasks[taskIdx];
  const currentStep = currentTask?.subtasks.find((s) => s.status === "PENDING");

  useEffect(() => {
    if (activeTasks.length === 0) setDone(true);
  }, [activeTasks.length]);

  useEffect(() => {
    setElapsed(0);
    elapsedRef.current = 0;
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (currentStep) {
      intervalRef.current = setInterval(() => {
        setElapsed((s) => { elapsedRef.current = s + 1; return s + 1; });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [currentStep?.id]);

  const handleDone = useCallback(async () => {
    if (!currentTask || !currentStep) return;
    const captured = elapsedRef.current > 0 ? elapsedRef.current : undefined;
    if (intervalRef.current) clearInterval(intervalRef.current);
    await onStepDone(currentTask.id, currentStep.id, captured);
    setSessionDone((n) => n + 1);
    confetti({ particleCount: 60, spread: 50, origin: { y: 0.6 }, colors: ["#FFE500", "#B8FF57"] });
    const remaining = currentTask.subtasks.filter((s) => s.status === "PENDING" && s.id !== currentStep.id);
    if (remaining.length === 0 && taskIdx < activeTasks.length - 1) {
      setTaskIdx((i) => i + 1);
    }
  }, [currentTask, currentStep, onStepDone, taskIdx, activeTasks.length]);

  const handleSkip = useCallback(async () => {
    if (!currentStep) return;
    await onStepSkip(currentStep.id);
  }, [currentStep, onStepSkip]);

  const handleNextTask = () => {
    if (taskIdx < activeTasks.length - 1) setTaskIdx((i) => i + 1);
    else setTaskIdx(0);
  };

  // 4-7-8 breathing exercise
  const startBreathe = () => {
    setBreathePhase("in");
    setBreatheCount(0);
    let count = 0;
    const cycle = () => {
      count++;
      if (count > 3) { setBreathePhase(null); return; }
      setBreathePhase("in");
      setBreatheCount(count);
      setTimeout(() => setBreathePhase("hold"), 4000);
      setTimeout(() => setBreathePhase("out"), 11000);
      setTimeout(() => cycle(), 19000);
    };
    cycle();
  };

  if (done || activeTasks.length === 0) {
    return (
      <div className="fixed inset-0 z-[300] flex flex-col items-center justify-center" style={{ backgroundColor: "#B8FF57" }}>
        <div className="text-7xl mb-6">🎉</div>
        <h2 className="text-3xl font-black mb-3 text-center">Wszystko zrobione!</h2>
        <p className="font-medium mb-8" style={{ color: "#333" }}>Niesamowity wynik! Odpoczywaj.</p>
        <button onClick={onClose} className="nb-btn nb-btn-primary" style={{ padding: "14px 32px", fontSize: "1.1rem" }}>
          Zamknij Brain Mode
        </button>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[300] flex flex-col"
      style={{ backgroundColor: "#FFFEF0" }}
    >
      {/* Minimal top bar */}
      <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "2px solid #000" }}>
        <div className="flex items-center gap-2">
          <Brain size={20} strokeWidth={2.5} style={{ color: "#000" }} />
          <span className="font-black text-sm">Brain Mode</span>
          {sessionDone > 0 && (
            <span className="nb-badge" style={{ backgroundColor: "#B8FF57", fontSize: "0.65rem" }}>
              ✓ {sessionDone}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-bold text-xs" style={{ color: "#888" }}>
            Zadanie {taskIdx + 1}/{activeTasks.length}
          </span>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: "4px" }}>
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 max-w-lg mx-auto w-full">

        {/* Breathe overlay */}
        {breathePhase && (
          <div
            className="fixed inset-0 flex flex-col items-center justify-center z-10"
            style={{ backgroundColor: "rgba(0,0,0,0.85)" }}
          >
            <div
              className="rounded-full flex items-center justify-center font-black text-2xl"
              style={{
                width: breathePhase === "in" ? "200px" : breathePhase === "hold" ? "200px" : "120px",
                height: breathePhase === "in" ? "200px" : breathePhase === "hold" ? "200px" : "120px",
                backgroundColor: breathePhase === "hold" ? "#FFE500" : breathePhase === "in" ? "#B8FF57" : "#00D4FF",
                border: "4px solid #fff",
                transition: "all 4s ease",
                color: "#000",
              }}
            >
              {breathePhase === "in" ? "Wdech" : breathePhase === "hold" ? "Trzymaj" : "Wydech"}
            </div>
            <p className="font-bold text-white mt-6">Oddech {breatheCount}/3</p>
          </div>
        )}

        {/* Task name */}
        <p className="font-bold text-sm mb-2 text-center" style={{ color: "#888" }}>
          {currentTask.title}
        </p>

        {/* BIG step */}
        <div
          className="w-full rounded-3xl p-8 mb-8 text-center"
          style={{
            backgroundColor: "#FFE500",
            border: "4px solid #000",
            boxShadow: "6px 6px 0 #000",
          }}
        >
          <div className="text-5xl mb-4">🎯</div>
          <p className="font-black text-xl leading-snug">{currentStep?.title}</p>
          <div className="flex items-center justify-center gap-3 mt-3">
            {currentStep?.estimatedMinutes && (
              <span className="font-bold text-sm" style={{ color: "#555" }}>
                ~{currentStep.estimatedMinutes} min
              </span>
            )}
            <span
              className="flex items-center gap-1 font-black text-sm"
              style={{ color: elapsed > (currentStep?.estimatedMinutes ?? 999) * 60 ? "#FF6B6B" : "#555" }}
            >
              <Timer size={13} />
              {String(Math.floor(elapsed / 60)).padStart(2, "0")}:{String(elapsed % 60).padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={handleDone}
            className="w-full flex items-center justify-center gap-3 font-black text-lg rounded-2xl"
            style={{
              padding: "18px",
              backgroundColor: "#B8FF57",
              border: "3px solid #000",
              boxShadow: "4px 4px 0 #000",
              cursor: "pointer",
            }}
          >
            <CheckCircle2 size={24} />
            ZROBIONE!
          </button>

          <div className="flex gap-3">
            <button
              onClick={handleSkip}
              className="flex-1 flex items-center justify-center gap-2 font-black rounded-2xl"
              style={{
                padding: "14px",
                backgroundColor: "#e0e0e0",
                border: "3px solid #000",
                boxShadow: "3px 3px 0 #000",
                cursor: "pointer",
              }}
            >
              <SkipForward size={18} /> Pomiń krok
            </button>
            <button
              onClick={handleNextTask}
              className="flex-1 flex items-center justify-center gap-2 font-black rounded-2xl"
              style={{
                padding: "14px",
                backgroundColor: "#fff",
                border: "3px solid #000",
                boxShadow: "3px 3px 0 #000",
                cursor: "pointer",
              }}
            >
              <ChevronRight size={18} /> Inne zadanie
            </button>
          </div>

          <button
            onClick={startBreathe}
            className="flex items-center justify-center gap-2 font-bold text-sm rounded-2xl"
            style={{
              padding: "12px",
              backgroundColor: "#00D4FF",
              border: "2px solid #000",
              boxShadow: "2px 2px 0 #000",
              cursor: "pointer",
              opacity: breathePhase ? 0.5 : 1,
            }}
            disabled={!!breathePhase}
          >
            <Zap size={16} /> Ćwiczenie oddechowe (4-7-8)
          </button>
        </div>

        {/* Progress dots */}
        <div className="flex gap-2 mt-8">
          {activeTasks.map((_, i) => (
            <button
              key={i}
              onClick={() => setTaskIdx(i)}
              style={{
                width: "10px", height: "10px",
                borderRadius: "50%",
                backgroundColor: i === taskIdx ? "#000" : "#ccc",
                border: "none", cursor: "pointer",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
