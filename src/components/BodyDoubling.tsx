"use client";

import { useState, useEffect, useRef } from "react";
import { X, Users, Zap } from "lucide-react";
import confetti from "canvas-confetti";

interface BodyDoublingProps {
  onClose: () => void;
}

function playTickSound() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
  } catch { /* ignore */ }
}

export function BodyDoubling({ onClose }: BodyDoublingProps) {
  const [activeCount, setActiveCount] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [sessionMinutes, setSessionMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [done, setDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetchCount();
    const poll = setInterval(fetchCount, 30000);
    return () => clearInterval(poll);
  }, []);

  async function fetchCount() {
    try {
      const res = await fetch("/api/body-double");
      if (res.ok) {
        const d = await res.json();
        setActiveCount(d.activeCount);
      }
    } catch { /* ignore */ }
  }

  function startSession() {
    setRunning(true);
    setTimeLeft(sessionMinutes * 60);
    setSeconds(0);
    setDone(false);

    fetch("/api/body-double", { method: "POST" }).catch(() => {});
    pingRef.current = setInterval(() => {
      fetch("/api/body-double", { method: "POST" }).catch(() => {});
      fetchCount();
    }, 60000);

    countdownRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(countdownRef.current!);
          clearInterval(pingRef.current!);
          setRunning(false);
          setDone(true);
          confetti({ particleCount: 100, spread: 70, origin: { y: 0.5 }, colors: ["#FFE500", "#B8FF57", "#00D4FF"] });
          return 0;
        }
        if (t % 60 === 0) playTickSound();
        return t - 1;
      });
    }, 1000);

    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  }

  function stopSession() {
    clearInterval(timerRef.current!);
    clearInterval(pingRef.current!);
    clearInterval(countdownRef.current!);
    setRunning(false);
  }

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current!);
      clearInterval(pingRef.current!);
      clearInterval(countdownRef.current!);
    };
  }, []);

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const elapsed = Math.floor(seconds / 60);
  const total = sessionMinutes * 60;
  const progress = ((total - timeLeft) / total) * 100;
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const peopleText =
    activeCount === null ? "…"
    : activeCount === 0 ? "Tylko Ty"
    : activeCount === 1 ? "1 osoba też pracuje"
    : `${activeCount} osoby też pracują`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="nb-card p-6 w-full max-w-sm" style={{ backgroundColor: "#fff" }}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Users size={20} strokeWidth={2.5} />
            <h3 className="text-xl font-black">Body Doubling</h3>
          </div>
          <button onClick={onClose} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }}>
            <X size={18} />
          </button>
        </div>

        {/* Active users pill */}
        <div
          className="flex items-center justify-center gap-2 mb-5 py-2 px-4 rounded-xl"
          style={{ backgroundColor: "#B8FF57", border: "3px solid #000", boxShadow: "3px 3px 0 #000" }}
        >
          <span className="text-lg">👥</span>
          <span className="font-black">{peopleText}</span>
        </div>

        {!running && !done && (
          <>
            <p className="text-sm font-medium mb-4 text-center" style={{ color: "#555" }}>
              Pracuj razem z innymi użytkownikami Questly. Sama świadomość, że inni też pracują, pomaga się skupić.
            </p>
            <div className="flex gap-2 mb-4 justify-center">
              {[10, 25, 50].map((min) => (
                <button
                  key={min}
                  onClick={() => { setSessionMinutes(min); setTimeLeft(min * 60); }}
                  className="nb-btn flex-1 justify-center"
                  style={{
                    padding: "8px",
                    backgroundColor: sessionMinutes === min ? "#FFE500" : "#fff",
                  }}
                >
                  {min}min
                </button>
              ))}
            </div>
            <button
              onClick={startSession}
              className="nb-btn nb-btn-dark w-full justify-center"
              style={{ padding: "14px", fontSize: "1rem" }}
            >
              <Zap size={18} /> Zaczynam pracować
            </button>
          </>
        )}

        {running && (
          <>
            <div className="flex justify-center mb-4">
              <div className="relative">
                <svg width="128" height="128" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="64" cy="64" r="54" fill="none" stroke="#e0e0e0" strokeWidth="10" />
                  <circle
                    cx="64" cy="64" r="54"
                    fill="none"
                    stroke="#00D4FF"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    style={{ transition: "stroke-dashoffset 1s linear" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black tabular-nums" style={{ lineHeight: 1 }}>
                    {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
                  </span>
                  <span className="text-xs font-bold mt-1" style={{ color: "#555" }}>FOKUS</span>
                </div>
              </div>
            </div>
            <p className="text-center text-sm font-bold mb-4" style={{ color: "#555" }}>
              Pracujesz już {elapsed} min 💪
            </p>
            <button
              onClick={stopSession}
              className="nb-btn nb-btn-coral w-full justify-center"
              style={{ padding: "12px" }}
            >
              Zatrzymaj
            </button>
          </>
        )}

        {done && (
          <div className="text-center">
            <div className="text-5xl mb-3">🎉</div>
            <h4 className="text-xl font-black mb-1">Sesja ukończona!</h4>
            <p className="font-medium mb-4" style={{ color: "#555" }}>
              Przepracowałeś {sessionMinutes} minut razem z innymi!
            </p>
            <button onClick={onClose} className="nb-btn nb-btn-lime w-full justify-center" style={{ padding: "12px" }}>
              Zamknij ✓
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
