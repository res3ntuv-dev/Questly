"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, RotateCcw, Timer, X } from "lucide-react";
import confetti from "canvas-confetti";

const PRESETS = [10, 15, 25, 50];

function playDoneSound() {
  try {
    const ctx = new AudioContext();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.4);
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.4);
    });
  } catch {
    // Web Audio API niedostępne
  }
}

interface PomodoroTimerProps {
  onClose: () => void;
  onComplete?: (minutes: number) => void;
}

export function PomodoroTimer({ onClose, onComplete }: PomodoroTimerProps) {
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSeconds = selectedMinutes * 60;
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const handleDone = useCallback(() => {
    setRunning(false);
    setDone(true);
    playDoneSound();
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#FFE500", "#B8FF57", "#00D4FF"],
    });
    onComplete?.(selectedMinutes);
  }, [selectedMinutes, onComplete]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current!);
            handleDone();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, handleDone]);

  function selectPreset(min: number) {
    setSelectedMinutes(min);
    setSecondsLeft(min * 60);
    setRunning(false);
    setDone(false);
  }

  function reset() {
    setSecondsLeft(selectedMinutes * 60);
    setRunning(false);
    setDone(false);
  }

  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="nb-card p-6 w-full max-w-sm" style={{ backgroundColor: "#fff" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Timer size={20} strokeWidth={2.5} />
            <h3 className="text-xl font-black">Pomodoro</h3>
          </div>
          <button onClick={onClose} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }}>
            <X size={18} />
          </button>
        </div>

        {/* Preset buttons */}
        <div className="flex gap-2 mb-6">
          {PRESETS.map((min) => (
            <button
              key={min}
              onClick={() => selectPreset(min)}
              className="nb-btn flex-1 justify-center"
              style={{
                padding: "8px 4px",
                fontSize: "0.85rem",
                backgroundColor: selectedMinutes === min ? "#FFE500" : "#fff",
              }}
            >
              {min}m
            </button>
          ))}
        </div>

        {/* Circle timer */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <svg width="128" height="128" style={{ transform: "rotate(-90deg)" }}>
              <circle
                cx="64" cy="64" r="54"
                fill="none"
                stroke="#e0e0e0"
                strokeWidth="10"
              />
              <circle
                cx="64" cy="64" r="54"
                fill="none"
                stroke={done ? "#B8FF57" : running ? "#00D4FF" : "#FFE500"}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s ease" }}
              />
            </svg>
            {/* Time display */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center"
            >
              {done ? (
                <span className="text-3xl">🎉</span>
              ) : (
                <>
                  <span className="text-3xl font-black tabular-nums" style={{ lineHeight: 1 }}>
                    {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
                  </span>
                  <span className="text-xs font-bold mt-1" style={{ color: "#555" }}>
                    {running ? "FOKUS" : "GOTOWY"}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {done ? (
          <div className="text-center mb-4">
            <p className="text-lg font-black mb-1">Świetna robota! 🔥</p>
            <p className="text-sm font-medium" style={{ color: "#555" }}>
              +{Math.round(selectedMinutes / 5) * 5} XP za fokus
            </p>
          </div>
        ) : null}

        {/* Controls */}
        <div className="flex gap-3">
          {!done ? (
            <>
              <button
                onClick={() => setRunning((r) => !r)}
                className={`nb-btn flex-1 justify-center text-lg ${running ? "nb-btn-coral" : "nb-btn-primary"}`}
                style={{ padding: "14px" }}
              >
                {running ? <><Pause size={20} /> Pauza</> : <><Play size={20} /> Start</>}
              </button>
              <button
                onClick={reset}
                className="nb-btn nb-btn-ghost"
                style={{ padding: "14px" }}
              >
                <RotateCcw size={18} />
              </button>
            </>
          ) : (
            <button
              onClick={onClose}
              className="nb-btn nb-btn-lime w-full justify-center text-lg"
              style={{ padding: "14px" }}
            >
              Zamknij ✓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
