"use client";

import type { TimerState } from "@/hooks/useTimer";

const PRESETS = [10, 15, 25, 50];

interface TimerDisplayProps {
  timer: TimerState;
  onSelectPreset: (min: number) => void;
  onToggle: () => void;
  onPause: () => void;
  onClose: () => void;
  visible: boolean;
}

export function TimerDisplay({
  timer,
  onSelectPreset,
  onToggle,
  onPause,
  onClose,
  visible,
}: TimerDisplayProps) {
  if (!visible) return null;

  const timerMins = Math.floor(timer.secondsLeft / 60);
  const timerSecs = timer.secondsLeft % 60;

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
      style={{
        backgroundColor: timer.isDone ? "#B8FF57" : timer.isRunning ? "#00D4FF" : "#fff",
        border: "2px solid #000",
        boxShadow: "2px 2px 0 #000",
        animation: "slideDown 0.2s ease-out",
        position: "relative",
      }}
    >
      {/* Presets */}
      {!timer.isRunning && !timer.isDone && (
        <div className="flex gap-1">
          {PRESETS.map((min) => (
            <button
              key={min}
              onClick={() => onSelectPreset(min)}
              className="text-xs font-black px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: timer.minutes === min ? "#000" : "transparent",
                color: timer.minutes === min ? "#fff" : "#000",
              }}
            >
              {min}
            </button>
          ))}
        </div>
      )}

      {/* Time display */}
      <button
        onClick={onToggle}
        className="font-black text-lg tabular-nums leading-none"
        style={{ minWidth: "52px", textAlign: "center" }}
      >
        {timer.isDone ? "✓" : `${String(timerMins).padStart(2, "0")}:${String(timerSecs).padStart(2, "0")}`}
      </button>

      {/* Pause + Close */}
      {timer.isRunning && (
        <button onClick={onPause} className="text-xs font-black" aria-label="Zatrzymaj timer">
          ❚❚
        </button>
      )}
      <button onClick={onClose} className="text-xs font-black" aria-label="Zamknij timer">
        ✕
      </button>

      {/* Mini progress bar */}
      <div
        className="absolute bottom-0 left-0 h-0.5 bg-black transition-all"
        style={{
          width: `${timer.progress}%`,
          opacity: timer.isRunning ? 1 : 0.3,
        }}
      />
    </div>
  );
}
