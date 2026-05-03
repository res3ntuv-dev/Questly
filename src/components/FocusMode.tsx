"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { X, CheckCircle2, SkipForward, Zap, Play, Pause, RotateCcw, FileText } from "lucide-react";
import confetti from "canvas-confetti";
import { playDoneSound } from "@/lib/sounds";

const TIMER_PRESETS = [10, 15, 25, 50];
const POMODORO_WORK = 25;
const POMODORO_BREAK = 5;

const SOUNDS = [
  { id: "off",   label: "Cisza",        emoji: "🔇" },
  { id: "brown", label: "Brown noise",   emoji: "🎧" },
  { id: "rain",  label: "Deszcz",        emoji: "🌧️" },
  { id: "cafe",  label: "Kawiarnia",     emoji: "☕" },
] as const;

type SoundId = typeof SOUNDS[number]["id"];

interface FocusModeProps {
  stepTitle: string;
  stepEstimatedMinutes: number | null;
  taskTitle: string;
  completedSteps: number;
  totalSteps: number;
  onDone: (actualSeconds?: number, note?: string) => void;
  onSkip: () => void;
  onClose: () => void;
}

export function FocusMode({
  stepTitle,
  stepEstimatedMinutes,
  taskTitle,
  completedSteps,
  totalSteps,
  onDone,
  onSkip,
  onClose,
}: FocusModeProps) {
  const [timerMinutes, setTimerMinutes] = useState(stepEstimatedMinutes ?? 25);
  const [secondsLeft, setSecondsLeft] = useState((stepEstimatedMinutes ?? 25) * 60);
  const [running, setRunning] = useState(false);
  const [timerDone, setTimerDone] = useState(false);
  const [pomodoroMode, setPomodoroMode] = useState(false);
  const [pomodoroPhase, setPomodoroPhase] = useState<"work" | "break">("work");
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [stepSeconds, setStepSeconds] = useState(0);
  const [doneAnim, setDoneAnim] = useState(false);
  const [activeSound, setActiveSound] = useState<SoundId>("off");
  const [volume, setVolume] = useState(0.35);
  const [showNote, setShowNote] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [pendingSeconds, setPendingSeconds] = useState<number | undefined>(undefined);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepSecondsRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const brownNoiseRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const pomodoroPhaseRef = useRef<"work" | "break">("work");

  const totalSeconds = timerMinutes * 60;
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const switchPomodoroPhase = useCallback((currentPhase: "work" | "break") => {
    if (currentPhase === "work") {
      setPomodoroPhase("break");
      setPomodoroCount((c) => c + 1);
      setTimerMinutes(POMODORO_BREAK);
      setSecondsLeft(POMODORO_BREAK * 60);
      setTimerDone(false);
      setRunning(true);
    } else {
      setPomodoroPhase("work");
      setTimerMinutes(POMODORO_WORK);
      setSecondsLeft(POMODORO_WORK * 60);
      setTimerDone(false);
      setRunning(true);
    }
  }, []);

  // Keep ref in sync with state for stable callbacks
  useEffect(() => { pomodoroPhaseRef.current = pomodoroPhase; }, [pomodoroPhase]);

  const handleTimerDone = useCallback(() => {
    setRunning(false);
    setTimerDone(true);
    playDoneSound();
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.5 }, colors: ["#FFE500", "#B8FF57", "#00D4FF"] });
    if (pomodoroMode) {
      // auto-switch after 1.5s — read phase from ref to avoid stale closure
      setTimeout(() => {
        switchPomodoroPhase(pomodoroPhaseRef.current);
      }, 1500);
    }
  }, [pomodoroMode, switchPomodoroPhase]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current!);
            handleTimerDone();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, handleTimerDone]);

  // Step timer - only counts when user is actively working
  useEffect(() => {
    if (running) {
      stepTimerRef.current = setInterval(() => setStepSeconds((s) => {
        const next = s + 1;
        stepSecondsRef.current = next;
        return next;
      }), 1000);
    } else {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    }
    return () => { if (stepTimerRef.current) clearInterval(stepTimerRef.current); };
  }, [running]);

  // Refs for stable keyboard handlers
  const handlersRef = useRef({ onClose, onSkip, onDone });
  useEffect(() => { handlersRef.current = { onClose, onSkip, onDone }; }, [onClose, onSkip, onDone]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const { onClose, onSkip, onDone } = handlersRef.current;
      if (e.key === "Escape" || e.key === "f" || e.key === "F") onClose();
      if (e.key === "d" || e.key === "D") {
        setDoneAnim(true);
        const captured = stepSecondsRef.current > 0 ? stepSecondsRef.current : undefined;
        if (stepTimerRef.current) clearInterval(stepTimerRef.current);
        setTimeout(() => onDone(captured), 400);
      }
      if (e.key === "s" || e.key === "S") onSkip();
      if (e.key === " ") { e.preventDefault(); setRunning((r) => !r); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []); // Stable - no re-registration on prop changes

  function selectPreset(min: number) {
    setPomodoroMode(false);
    setTimerMinutes(min);
    setSecondsLeft(min * 60);
    setRunning(false);
    setTimerDone(false);
  }

  function startPomodoro() {
    setPomodoroMode(true);
    setPomodoroPhase("work");
    setPomodoroCount(0);
    setTimerMinutes(POMODORO_WORK);
    setSecondsLeft(POMODORO_WORK * 60);
    setRunning(false);
    setTimerDone(false);
  }

  function resetTimer() {
    setSecondsLeft(timerMinutes * 60);
    setRunning(false);
    setTimerDone(false);
  }

  function stopSound() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    if (brownNoiseRef.current) {
      try { brownNoiseRef.current.stop(); } catch {}
      brownNoiseRef.current = null;
    }
    if (audioCtxRef.current) {
      try { audioCtxRef.current.close(); } catch {}
      audioCtxRef.current = null;
    }
  }

  function playSound(id: SoundId, vol: number = volume) {
    stopSound();
    if (id === "off") return;
    if (id === "brown") {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const bufferSize = ctx.sampleRate * 30;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const gain = ctx.createGain();
      gain.gain.value = vol;
      source.connect(gain);
      gain.connect(ctx.destination);
      gainNodeRef.current = gain;
      source.start();
      brownNoiseRef.current = source;
      return;
    }
    const urls: Record<string, string> = {
      rain: "https://cdn.pixabay.com/audio/2022/03/10/audio_c8c8a73467.mp3",
      cafe: "https://cdn.pixabay.com/audio/2022/03/24/audio_2cdb427d0d.mp3",
    };
    const audio = new Audio(urls[id]);
    audio.loop = true;
    audio.volume = vol;
    audio.play().catch(() => {});
    audioRef.current = audio;
  }

  useEffect(() => {
    playSound(activeSound, volume);
    return () => stopSound();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSound]);

  function handleVolumeChange(v: number) {
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
    if (gainNodeRef.current) gainNodeRef.current.gain.value = v;
  }

  function handleDone() {
    const captured = stepSeconds > 0 ? stepSeconds : undefined;
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
    setPendingSeconds(captured);
    setShowNote(true);
  }

  function submitNote() {
    setShowNote(false);
    setDoneAnim(true);
    setTimeout(() => onDone(pendingSeconds, noteText.trim() || undefined), 400);
  }

  const stepMins = Math.floor(stepSeconds / 60);
  const stepSecs = stepSeconds % 60;
  const overTime = stepEstimatedMinutes !== null && stepSeconds > (stepEstimatedMinutes ?? 0) * 60;

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
      style={{ backgroundColor: "#0a0a0a" }}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-5 right-5 flex items-center gap-2 font-black text-sm"
        style={{
          color: "#555",
          background: "none",
          border: "2px solid #333",
          borderRadius: "8px",
          padding: "6px 12px",
          cursor: "pointer",
        }}
      >
        <X size={16} /> ESC / F — wyjdź
      </button>

      {/* Task title + progress */}
      <div className="absolute top-5 left-5 flex items-center gap-3">
        <div
          className="px-3 py-1.5 rounded-lg font-black text-xs"
          style={{ backgroundColor: "#1a1a1a", color: "#666", border: "2px solid #333" }}
        >
          {taskTitle.length > 40 ? taskTitle.slice(0, 40) + "…" : taskTitle}
        </div>
        <div
          className="px-3 py-1.5 rounded-lg font-black text-xs"
          style={{ backgroundColor: "#00D4FF", color: "#000", border: "2px solid #000" }}
        >
          {completedSteps}/{totalSteps} kroków
        </div>
      </div>

      {/* Main content */}
      <div
        className="flex flex-col items-center"
        style={{
          maxWidth: "520px",
          width: "100%",
          padding: "0 24px",
          transition: "background 300ms",
        }}
      >
        {/* Step label */}
        <p className="font-black text-sm mb-4" style={{ color: "#555", letterSpacing: "0.1em" }}>
          TERAZ ZRÓB:
        </p>

        {/* Step title */}
        <h1
          className="font-black text-center mb-8"
          style={{
            fontSize: "clamp(1.6rem, 4vw, 2.4rem)",
            color: doneAnim ? "#B8FF57" : "#fff",
            lineHeight: 1.2,
            transition: "color 300ms",
          }}
        >
          {stepTitle}
        </h1>

        {/* SVG Circle Timer */}
        <div className="relative mb-6" style={{ width: 196, height: 196 }}>
          <svg width="196" height="196" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="98" cy="98" r="80" fill="none" stroke="#1e1e1e" strokeWidth="12" />
            <circle
              cx="98" cy="98" r="80"
              fill="none"
              stroke={timerDone ? "#B8FF57" : running ? "#00D4FF" : "#FFE500"}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {timerDone ? (
              <span style={{ fontSize: "3rem" }}>🎉</span>
            ) : (
              <>
                <span
                  className="font-black tabular-nums"
                  style={{ fontSize: "2.6rem", color: "#fff", lineHeight: 1 }}
                >
                  {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
                </span>
                <span className="font-black text-xs mt-1" style={{ color: "#555" }}>
                  {running ? "FOKUS" : "GOTOWY"}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Pomodoro mode indicator */}
        {pomodoroMode && (
          <div className="flex items-center gap-2 mb-3">
            <span
              className="font-black text-xs rounded-lg px-3 py-1"
              style={{
                backgroundColor: pomodoroPhase === "work" ? "#FF6B6B" : "#B8FF57",
                color: "#000",
                border: "2px solid #000",
              }}
            >
              {pomodoroPhase === "work" ? "🍅 PRACA" : "☕ PRZERWA"} #{pomodoroCount + (pomodoroPhase === "work" ? 1 : pomodoroCount)}
            </span>
            <button
              onClick={() => { setPomodoroMode(false); selectPreset(25); }}
              className="font-black text-xs"
              style={{ background: "none", border: "none", color: "#444", cursor: "pointer" }}
            >
              ✕ wyłącz
            </button>
          </div>
        )}

        {/* Preset buttons */}
        <div className="flex gap-2 mb-5 flex-wrap justify-center">
          {TIMER_PRESETS.map((min) => (
            <button
              key={min}
              onClick={() => selectPreset(min)}
              className="font-black text-sm rounded-lg"
              style={{
                padding: "6px 14px",
                backgroundColor: !pomodoroMode && timerMinutes === min ? "#FFE500" : "#1a1a1a",
                color: !pomodoroMode && timerMinutes === min ? "#000" : "#666",
                border: !pomodoroMode && timerMinutes === min ? "2px solid #FFE500" : "2px solid #333",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {min}m
            </button>
          ))}
          <button
            onClick={startPomodoro}
            className="font-black text-sm rounded-lg"
            style={{
              padding: "6px 14px",
              backgroundColor: pomodoroMode ? "#FF6B6B" : "#1a1a1a",
              color: pomodoroMode ? "#000" : "#666",
              border: pomodoroMode ? "2px solid #FF6B6B" : "2px solid #333",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            🍅 Pomodoro
          </button>
        </div>

        {/* Ambient sound picker */}
        <div className="flex gap-2 mb-5">
          {SOUNDS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSound(s.id)}
              className="font-black text-xs rounded-lg"
              style={{
                padding: "5px 10px",
                backgroundColor: activeSound === s.id ? "#B8FF57" : "#1a1a1a",
                color: activeSound === s.id ? "#000" : "#666",
                border: activeSound === s.id ? "2px solid #B8FF57" : "2px solid #333",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
              title={s.label}
            >
              {s.emoji} {s.label}
            </button>
          ))}
        </div>

        {/* Volume slider — shown only when sound is active */}
        {activeSound !== "off" && (
          <div className="flex items-center gap-3 mb-4" style={{ width: "100%", maxWidth: "320px" }}>
            <span className="font-black text-xs" style={{ color: "#444", flexShrink: 0 }}>🔈</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#B8FF57", cursor: "pointer" }}
              aria-label="Głośność dźwięku otoczenia"
            />
            <span className="font-black text-xs" style={{ color: "#444", flexShrink: 0 }}>🔊</span>
          </div>
        )}

        {/* Timer controls */}
        <div className="flex gap-3 mb-6">
          {!timerDone ? (
            <>
              <button
                onClick={() => setRunning((r) => !r)}
                className="flex items-center gap-2 font-black rounded-xl"
                style={{
                  padding: "14px 32px",
                  fontSize: "1.1rem",
                  backgroundColor: running ? "#FF6B6B" : "#00D4FF",
                  color: "#000",
                  border: "3px solid #000",
                  boxShadow: "4px 4px 0px #000",
                  cursor: "pointer",
                }}
              >
                {running ? <><Pause size={20} /> Pauza</> : <><Play size={20} /> Start</>}
              </button>
              <button
                onClick={resetTimer}
                style={{
                  padding: "14px",
                  backgroundColor: "#1a1a1a",
                  color: "#666",
                  border: "2px solid #333",
                  borderRadius: "12px",
                  cursor: "pointer",
                }}
              >
                <RotateCcw size={18} />
              </button>
            </>
          ) : (
            <p className="font-black" style={{ color: "#B8FF57", fontSize: "1.1rem" }}>
              Czas minął! Skończyłeś? 👇
            </p>
          )}
        </div>

        {/* Live step timer */}
        <div className="flex items-center gap-2 mb-8">
          <span
            className="font-black text-lg tabular-nums"
            style={{ color: overTime ? "#FF6B6B" : "#444" }}
          >
            ⏱ {String(stepMins).padStart(2, "0")}:{String(stepSecs).padStart(2, "0")}
          </span>
          {stepEstimatedMinutes && (
            <span className="text-xs font-bold" style={{ color: "#333" }}>
              / ~{stepEstimatedMinutes} min
            </span>
          )}
          {overTime && (
            <span className="text-xs font-black" style={{ color: "#FF6B6B" }}>Przekroczyłeś czas!</span>
          )}
        </div>

        {/* Note overlay */}
        {showNote && (
          <div
            className="fixed inset-0 z-[300] flex items-center justify-center p-6"
            style={{ backgroundColor: "rgba(0,0,0,0.8)" }}
          >
            <div
              className="w-full rounded-2xl p-6"
              style={{ maxWidth: "420px", backgroundColor: "#1a1a1a", border: "3px solid #FFE500", boxShadow: "6px 6px 0px #FFE500" }}
            >
              <div className="flex items-center gap-2 mb-4">
                <FileText size={20} style={{ color: "#FFE500" }} />
                <h3 className="font-black text-lg" style={{ color: "#fff" }}>Notatka po kroku</h3>
              </div>
              <p className="text-sm font-medium mb-4" style={{ color: "#888" }}>
                Co zaobserwowałeś? Co warto zapamiętać? (opcjonalne)
              </p>
              <textarea
                autoFocus
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) submitNote(); }}
                placeholder="np. zajęło dłużej przez X, następnym razem zacznę od Y..."
                rows={3}
                maxLength={500}
                className="w-full rounded-xl px-4 py-3 font-medium text-sm mb-4"
                style={{
                  backgroundColor: "#111",
                  border: "2px solid #333",
                  color: "#fff",
                  resize: "none",
                  outline: "none",
                }}
              />
              <div className="flex gap-3">
                <button
                  onClick={submitNote}
                  className="flex items-center gap-2 font-black flex-1 justify-center rounded-xl"
                  style={{ padding: "12px", backgroundColor: "#B8FF57", color: "#000", border: "3px solid #000", cursor: "pointer" }}
                >
                  <CheckCircle2 size={18} /> Zapisz i zalicz
                </button>
                <button
                  onClick={() => { setShowNote(false); setDoneAnim(true); setTimeout(() => onDone(pendingSeconds), 400); }}
                  className="font-black rounded-xl"
                  style={{ padding: "12px 16px", backgroundColor: "#1a1a1a", color: "#666", border: "2px solid #333", cursor: "pointer" }}
                >
                  Pomiń
                </button>
              </div>
              <p className="text-xs text-center mt-3" style={{ color: "#444" }}>Ctrl+Enter — zapisz</p>
            </div>
          </div>
        )}

      {/* Action buttons */}
        <div className="flex gap-4 w-full" style={{ maxWidth: "380px" }}>
          <button
            onClick={handleDone}
            className="flex items-center justify-center gap-2 font-black flex-1 rounded-xl"
            style={{
              padding: "16px",
              fontSize: "1.1rem",
              backgroundColor: "#B8FF57",
              color: "#000",
              border: "3px solid #000",
              boxShadow: "4px 4px 0px #000",
              cursor: "pointer",
            }}
          >
            <CheckCircle2 size={22} /> Zrobione! <span style={{ fontSize: "0.75rem", opacity: 0.6 }}>[D]</span>
          </button>
          <button
            onClick={onSkip}
            className="flex items-center justify-center gap-2 font-black rounded-xl"
            style={{
              padding: "16px 20px",
              backgroundColor: "#1a1a1a",
              color: "#666",
              border: "2px solid #333",
              cursor: "pointer",
            }}
          >
            <SkipForward size={18} /> <span style={{ fontSize: "0.75rem" }}>[S]</span>
          </button>
        </div>

        {/* Keyboard hints */}
        <div className="flex items-center gap-4 mt-6">
          {[
            { key: "Spacja", label: "Start/Pauza" },
            { key: "D", label: "Zrobione" },
            { key: "S", label: "Pomiń" },
            { key: "F / Esc", label: "Wyjdź" },
          ].map(({ key, label }) => (
            <span key={key} className="flex items-center gap-1" style={{ fontSize: "0.7rem", color: "#333" }}>
              <kbd
                style={{
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  padding: "2px 6px", borderRadius: "4px", fontSize: "0.65rem",
                  fontFamily: "monospace", fontWeight: 900,
                  backgroundColor: "#1a1a1a", border: "1.5px solid #333",
                  color: "#666",
                }}
              >{key}</kbd>
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* XP preview bottom */}
      <div
        className="absolute bottom-5 flex items-center gap-2 font-black text-sm"
        style={{ color: "#333" }}
      >
        <Zap size={14} style={{ color: "#FFE500" }} />
        Focus Mode aktywny
      </div>
    </div>
  );
}
