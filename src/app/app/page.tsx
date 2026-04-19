"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Plus, Loader2, CheckCircle2, SkipForward, Zap, Menu, Trash2,
  LogOut, Sparkles, ChevronRight, Trophy, Flame,
  AlertCircle, X, Timer, TrendingUp, Star, Send, CalendarDays, Users
} from "lucide-react";
import confetti from "canvas-confetti";
import { LevelUpModal } from "@/components/LevelUpModal";
import { FocusMode } from "@/components/FocusMode";
import { AIDailyPlan } from "@/components/AIDailyPlan";
import { BodyDoubling } from "@/components/BodyDoubling";
import { AIChat } from "@/components/AIChat";
import { DailyCheckin } from "@/components/DailyCheckin";
import { CrisisMode } from "@/components/CrisisMode";
import { ShutdownRitual } from "@/components/ShutdownRitual";
import { GuiltFreeBanner } from "@/components/GuiltFreeBanner";
import { ADHDTip } from "@/components/ADHDTip";
import { DailyChallenge } from "@/components/DailyChallenge";
import { UltraFocus } from "@/components/UltraFocus";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { EnergyTracker } from "@/components/EnergyTracker";
import { DistractionTracker } from "@/components/DistractionTracker";
import { TaskQueue } from "@/components/TaskQueue";
import { VoiceInputButton } from "@/components/VoiceInputButton";
import { getLevelTitle, getXPForNextLevel, getXPInCurrentLevel } from "@/lib/levels";
import { type Achievement } from "@/lib/achievements";
import { TASK_TEMPLATES } from "@/lib/task-templates";

type Step = {
  id: string;
  title: string;
  estimatedMinutes: number | null;
  status: string;
  order: number;
  notes: string | null;
};

type Task = {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  tags: string[];
  subtasks: Step[];
};

type UserStats = {
  totalXP: number;
  level: number;
  streakDays: number;
  daysSinceLastActive: number;
};


export default function AppPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<UserStats>({ totalXP: 0, level: 1, streakDays: 0, daysSinceLastActive: 0 });
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [decomposing, setDecomposing] = useState(false);
  const [pendingSteps, setPendingSteps] = useState<{ title: string; estimatedMinutes: number }[]>([]);
  const [limitError, setLimitError] = useState<string | null>(null);
  const [mood, setMood] = useState<"great" | "ok" | "bad">("ok");
  const [xpPop, setXpPop] = useState<number | null>(null);
  const [doneAnim, setDoneAnim] = useState(false);
  const [levelUpData, setLevelUpData] = useState<number | null>(null);
  const [allTasksDone, setAllTasksDone] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerDone, setTimerDone] = useState(false);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [showCheckin, setShowCheckin] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [showShutdown, setShowShutdown] = useState(false);
  const [splitting, setSplitting] = useState(false);
  const [achievementToast, setAchievementToast] = useState<Achievement | null>(null);
  const [bonusToasts, setBonusToasts] = useState<string[]>([]);
  const [stepsCompletedToday, setStepsCompletedToday] = useState(0);
  const [freezeActive, setFreezeActive] = useState(false);
  const [freezeLoading, setFreezeLoading] = useState(false);
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [suggestedPriority, setSuggestedPriority] = useState<{ priority: string; reason: string } | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null);
  const [taskTag, setTaskTag] = useState<string | null>(null);
  const [recurringRule, setRecurringRule] = useState<string | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: "", age: "", tag: "", text: "", stars: 5 });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSent, setReviewSent] = useState(false);
  const [draggedStepId, setDraggedStepId] = useState<string | null>(null);
  const [dragOverStepId, setDragOverStepId] = useState<string | null>(null);
  const [reorderSaved, setReorderSaved] = useState(false);
  const [showFocusMode, setShowFocusMode] = useState(false);
  const [showUltraFocus, setShowUltraFocus] = useState(false);
  const [showDailyPlan, setShowDailyPlan] = useState(false);
  const [showBodyDouble, setShowBodyDouble] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [projects, setProjects] = useState<{ id: string; name: string; color: string }[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [stepNote, setStepNote] = useState("");
  const [stepNoteOpen, setStepNoteOpen] = useState(false);
  const [stepNoteSaving, setStepNoteSaving] = useState(false);
  const prevStepId = useRef<string | null>(null);
  const [stepSeconds, setStepSeconds] = useState(0);
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [timeCompare, setTimeCompare] = useState<{ actual: number; estimated: number | null } | null>(null);
  const priorityDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  // Inline timer logic
  const timerTotalSeconds = timerMinutes * 60;
  const timerProgress = ((timerTotalSeconds - timerSecondsLeft) / timerTotalSeconds) * 100;
  const timerMins = Math.floor(timerSecondsLeft / 60);
  const timerSecs = timerSecondsLeft % 60;

  useEffect(() => {
    if (timerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSecondsLeft((s) => {
          if (s <= 1) {
            clearInterval(timerIntervalRef.current!);
            setTimerRunning(false);
            setTimerDone(true);
            confetti({ particleCount: 80, spread: 60, origin: { y: 0.5 }, colors: ["#FFE500", "#B8FF57", "#00D4FF"] });
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => { if (timerIntervalRef.current) clearInterval(timerIntervalRef.current); };
  }, [timerRunning]);

  function selectTimerPreset(min: number) {
    setTimerMinutes(min);
    setTimerSecondsLeft(min * 60);
    setTimerRunning(false);
    setTimerDone(false);
  }

  function resetTimer() {
    setTimerSecondsLeft(timerMinutes * 60);
    setTimerRunning(false);
    setTimerDone(false);
  }

  function toggleTimer() {
    if (timerDone) {
      resetTimer();
    } else {
      setTimerRunning((r) => !r);
    }
  }

  function closeTimer() {
    setShowTimer(false);
    setTimerRunning(false);
    setTimerDone(false);
    setTimerMinutes(25);
    setTimerSecondsLeft(25 * 60);
  }

  const currentStepId = tasks
    .find((t) => t.status === "PENDING" || t.status === "IN_PROGRESS")
    ?.subtasks
    .filter((s) => s.status === "PENDING")
    .sort((a, b) => a.order - b.order)[0]?.id ?? null;

  useEffect(() => {
    setStepSeconds(0);
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    if (currentStepId) {
      stepTimerRef.current = setInterval(() => setStepSeconds((s) => s + 1), 1000);
    }
    return () => { if (stepTimerRef.current) clearInterval(stepTimerRef.current); };
  }, [currentStepId]);

  const fetchTasks = useCallback(async () => {
    const res = await fetch("/api/tasks");
    if (res.ok) {
      const data = await res.json();
      setTasks(data);
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    const res = await fetch("/api/user/stats");
    if (res.ok) {
      const data = await res.json();
      setStats(data);
    }
    fetch("/api/user/streak-freeze")
      .then((r) => r.json())
      .then((d) => setFreezeActive(d.active))
      .catch((error) => {
        console.error("Failed to fetch streak freeze status:", error);
        setFreezeActive(false);
      });
  }, []);

  async function handleStreakFreeze() {
    setFreezeLoading(true);
    const res = await fetch("/api/user/streak-freeze", { method: "POST" });
    const d = await res.json();
    if (d.ok) {
      setFreezeActive(true);
      fetchStats();
    }
    setFreezeLoading(false);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey) return;
      if (showAddTask || showTimer || showCheckin || showCrisis || showFocusMode) return;

      const task = tasks.find((t) => t.status !== "DONE" && t.status !== "SKIPPED");
      const step = task?.subtasks.find((s) => s.status === "PENDING");

      if (e.key === "f" || e.key === "F") {
        if (task && step) setShowFocusMode((v) => !v);
      } else if (e.key === "d" || e.key === "D") {
        if (task && step) handleStepDone(task.id, step.id);
      } else if (e.key === "s" || e.key === "S") {
        if (step) handleStepSkip(step.id);
      } else if (e.key === "t" || e.key === "T") {
        setShowTimer(true);
      } else if (e.key === "n" || e.key === "N") {
        setShowAddTask(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tasks, showAddTask, showTimer, showCheckin, showCrisis, showFocusMode]);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status === "authenticated") {
      fetchTasks();
      fetchStats();
      fetch("/api/user/onboarding")
        .then((r) => r.json())
        .then((d) => { if (!d.onboardingDone) setShowOnboarding(true); })
        .catch((error) => {
          console.error("Failed to fetch onboarding status:", error);
        });
      const action = new URLSearchParams(window.location.search).get("action");
      if (action === "new") {
        setTimeout(() => setShowAddTask(true), 500);
      } else if (action === "crisis") {
        setTimeout(() => setShowCrisis(true), 500);
      } else {
        fetch("/api/user/checkin").then((r) => r.json()).then((d) => {
          if (!d.done) setTimeout(() => setShowCheckin(true), 800);
        });
      }
    }
  }, [status, fetchTasks, fetchStats]);

  const activeTask = tasks.find((t) => t.status !== "DONE" && t.status !== "SKIPPED");
  const currentStep = activeTask?.subtasks.find((s) => s.status === "PENDING");
  const completedSteps = activeTask?.subtasks.filter((s) => s.status === "DONE").length ?? 0;
  const totalSteps = activeTask?.subtasks.length ?? 0;
  const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "n" || e.key === "N") { e.preventDefault(); setShowAddTask(true); }
      if ((e.key === "f" || e.key === "F") && currentStep) { e.preventDefault(); setShowFocusMode(true); }
      if (e.key === "c" || e.key === "C") { e.preventDefault(); setShowCheckin(true); }
      if (e.key === "?") { e.preventDefault(); setShowShortcuts((v) => !v); }
      if (e.key === "Escape") { setShowShortcuts(false); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentStep]);

  useEffect(() => {
    if (showAddTask) {
      fetch("/api/projects")
        .then((r) => (r.ok ? r.json() : []))
        .then(setProjects)
        .catch((error) => {
          console.error("Failed to fetch projects:", error);
          setProjects([]);
        });
    }
  }, [showAddTask]);

  async function handleDecompose() {
    if (!newTaskTitle.trim()) return;
    setDecomposing(true);
    setPendingSteps([]);
    setLimitError(null);

    const res = await fetch("/api/decompose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTaskTitle, mood, dueDate: newTaskDueDate || undefined }),
    });

    const data = await res.json();
    setDecomposing(false);

    if (data.error === "ai_limit") {
      setLimitError(data.message);
      return;
    }
    if (data.steps) {
      setPendingSteps(data.steps);
      setTaskTag(data.tag ?? null);
    }
  }

  async function handleAddTask() {
    if (!newTaskTitle.trim()) return;
    setLimitError(null);

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTaskTitle, steps: pendingSteps, priority: selectedPriority ?? undefined, dueDate: newTaskDueDate || undefined, tag: taskTag ?? undefined, recurringRule: recurringRule ?? undefined, projectId: selectedProjectId ?? undefined }),
    });

    if (!res.ok) {
      const data = await res.json();
      if (data.error === "free_limit") {
        setLimitError(data.message);
        return;
      }
    }

    if (res.ok) {
      setNewTaskTitle("");
      setPendingSteps([]);
      setShowAddTask(false);
      setSuggestedPriority(null);
      setSelectedPriority(null);
      setNewTaskDueDate("");
      setTaskTag(null);
      setRecurringRule(null);
      fetchTasks();
    }
  }

  async function handleStepDone(taskId: string, stepId: string, estimatedMinutes?: number | null) {
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    const actualMinutes = Math.round(stepSeconds / 60);
    if (estimatedMinutes !== undefined) {
      setTimeCompare({ actual: actualMinutes, estimated: estimatedMinutes });
      setTimeout(() => setTimeCompare(null), 4000);
    }
    const res = await fetch(`/api/tasks/${stepId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "DONE" }),
    });

    const data = await res.json();
    const xpGained = data.xpGained ?? 10;

    setXpPop(xpGained);
    setDoneAnim(true);
    setStepsCompletedToday((n) => n + 1);
    setTimeout(() => { setXpPop(null); setDoneAnim(false); }, 1500);

    if (data.bonuses?.length > 0) {
      setBonusToasts(data.bonuses);
      setTimeout(() => setBonusToasts([]), 3000);
    }

    if (data.levelUp && data.newLevel) {
      setTimeout(() => setLevelUpData(data.newLevel), 600);
    }

    const updatedTask = tasks.find((t) => t.id === taskId);
    const remainingSteps = updatedTask?.subtasks.filter(
      (s) => s.status === "PENDING" && s.id !== stepId
    );

    if (remainingSteps?.length === 0) {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "DONE" }),
      });
      setAllTasksDone(true);
      confetti({ particleCount: 200, spread: 120, origin: { y: 0.5 }, colors: ["#FFE500", "#FF6B6B", "#00D4FF", "#B8FF57"] });
      setTimeout(() => confetti({ particleCount: 150, spread: 80, origin: { x: 0.1, y: 0.6 }, colors: ["#FFE500", "#B8FF57"] }), 400);
      setTimeout(() => confetti({ particleCount: 150, spread: 80, origin: { x: 0.9, y: 0.6 }, colors: ["#00D4FF", "#FF6B6B"] }), 700);
    }

    fetchTasks();
    fetchStats();

    fetch("/api/user/achievements/check", { method: "POST" })
      .then((r) => r.json())
      .then((d) => {
        if (d.newAchievements?.length > 0) {
          setAchievementToast(d.newAchievements[0]);
          setTimeout(() => setAchievementToast(null), 4000);
        }
      });
  }

  async function handleReorderSteps(taskId: string, fromId: string, toId: string) {
    if (fromId === toId) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const steps = [...task.subtasks].sort((a, b) => a.order - b.order);
    const fromIdx = steps.findIndex((s) => s.id === fromId);
    const toIdx = steps.findIndex((s) => s.id === toId);
    if (fromIdx === -1 || toIdx === -1) return;
    const reordered = [...steps];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    const orderedIds = reordered.map((s) => s.id);
    setTasks((prev) => prev.map((t) =>
      t.id === taskId
        ? { ...t, subtasks: reordered.map((s, i) => ({ ...s, order: i })) }
        : t
    ));
    await fetch("/api/tasks/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds }),
    });
    setReorderSaved(true);
    setTimeout(() => setReorderSaved(false), 1500);
  }

  async function handleSubstep(stepId: string) {
    setSplitting(true);
    await fetch("/api/substep", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stepId }),
    });
    await fetchTasks();
    setSplitting(false);
  }

  async function handleStepSkip(stepId: string) {
    await fetch(`/api/tasks/${stepId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "SKIPPED" }),
    });
    fetchTasks();
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  const xpForNext = getXPForNextLevel(stats.level);
  const xpInCurrentLevel = getXPInCurrentLevel(stats.totalXP);
  const xpProgress = xpInCurrentLevel;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      {/* HEADER */}
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "var(--background)" }} className="sticky top-0 z-40">
        <div className="w-full px-6 py-3 flex items-center gap-4">
          {/* Logo — lewa strona */}
          <a href="/" className="flex items-center gap-2 flex-1" style={{ textDecoration: "none", color: "inherit" }}>
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-lg flex-shrink-0"
              style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}
            >
              Q
            </div>
            <span className="font-black text-lg">Questly</span>
          </a>

          {/* Stats — środek */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 nb-badge" style={{ backgroundColor: "#FFE500" }}>
              <Zap size={14} strokeWidth={2.5} />
              <span>{stats.totalXP} XP</span>
            </div>

            {/* INLINE TIMER */}
            {showTimer && (
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                style={{
                  backgroundColor: timerDone ? "#B8FF57" : timerRunning ? "#00D4FF" : "#fff",
                  border: "2px solid #000",
                  boxShadow: "2px 2px 0 #000",
                  animation: "slideDown 0.2s ease-out",
                }}
              >
                {/* Presets */}
                {!timerRunning && !timerDone && (
                  <div className="flex gap-1">
                    {[10, 15, 25, 50].map((min) => (
                      <button
                        key={min}
                        onClick={() => selectTimerPreset(min)}
                        className="text-xs font-black px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: timerMinutes === min ? "#000" : "transparent",
                          color: timerMinutes === min ? "#fff" : "#000",
                        }}
                      >
                        {min}
                      </button>
                    ))}
                  </div>
                )}

                {/* Time display */}
                <button
                  onClick={toggleTimer}
                  className="font-black text-lg tabular-nums leading-none"
                  style={{ minWidth: "52px", textAlign: "center" }}
                >
                  {timerDone ? "✓" : `${String(timerMins).padStart(2, "0")}:${String(timerSecs).padStart(2, "0")}`}
                </button>

                {/* Pause + Close — separate buttons */}
                {timerRunning && (
                  <button onClick={() => setTimerRunning(false)} className="text-xs font-black" aria-label="Zatrzymaj timer">❚❚</button>
                )}
                <button onClick={closeTimer} className="text-xs font-black" aria-label="Zamknij timer">✕</button>

                {/* Mini progress bar */}
                <div
                  className="absolute bottom-0 left-0 h-0.5 bg-black transition-all"
                  style={{
                    width: `${timerProgress}%`,
                    opacity: timerRunning ? 1 : 0.3,
                  }}
                />
              </div>
            )}

            <div className="flex items-center gap-1 nb-badge" style={{ backgroundColor: "#FF6B6B" }}>
              <Flame size={14} strokeWidth={2.5} />
              <span>{stats.streakDays}d</span>
            </div>
            {stats.streakDays > 0 && (
              <button
                onClick={handleStreakFreeze}
                disabled={freezeActive || freezeLoading || stats.totalXP < 50}
                title={freezeActive ? "Freeze aktywny!" : stats.totalXP < 50 ? "Za mało XP (50 XP)" : "Wydaj 50 XP — chroń passę na 24h"}
                className="nb-badge"
                style={{
                  backgroundColor: freezeActive ? "#b57bee" : "#e0e0e0",
                  cursor: freezeActive || stats.totalXP < 50 ? "default" : "pointer",
                  opacity: stats.totalXP < 50 && !freezeActive ? 0.5 : 1,
                  border: "2px solid #000",
                  gap: "4px",
                }}
              >
                <span style={{ fontSize: "13px" }}>🛡️</span>
                <span style={{ fontSize: "11px", fontWeight: 900 }}>{freezeActive ? "ON" : "50 XP"}</span>
              </button>
            )}
          </div>

          {/* Nav — prawa strona */}
          <div className="flex items-center gap-1 flex-1 justify-end">
            {/* Primary — zawsze widoczne */}
            {[
              { label: "Nowe zadanie", icon: <Plus size={20} />, onClick: () => setShowAddTask(true), highlight: true },
              { label: "Focus Mode", icon: <Zap size={18} />, onClick: () => { if (currentStep) setShowFocusMode(true); }, disabled: !currentStep },
              { label: "Ultra Focus 🎯", icon: <span style={{ fontSize: "16px" }}>🎯</span>, onClick: () => { if (currentStep) setShowUltraFocus(true); }, disabled: !currentStep },
              { label: "Timer", icon: <Timer size={18} />, onClick: () => { if (showTimer) { closeTimer(); } else { setShowTimer(true); } }, active: showTimer },
              { label: "Check-in", icon: <CheckCircle2 size={18} />, onClick: () => setShowCheckin(true) },
            ].map(({ label, icon, onClick, highlight, disabled, active }) => (
              <button
                key={label}
                onClick={onClick}
                disabled={disabled}
                title={label}
                className="flex items-center justify-center rounded-lg"
                style={{
                  width: "36px", height: "36px", flexShrink: 0,
                  backgroundColor: highlight ? "#FFE500" : active ? "#00D4FF" : "transparent",
                  border: highlight ? "2px solid #000" : "2px solid transparent",
                  boxShadow: highlight ? "2px 2px 0 #000" : "none",
                  opacity: disabled ? 0.35 : 1,
                  cursor: disabled ? "default" : "pointer",
                  color: "var(--foreground)",
                }}
              >
                {icon}
              </button>
            ))}

            {/* Separator */}
            <div style={{ width: "1px", height: "24px", backgroundColor: "#00000022", margin: "0 4px" }} />

            {/* Profil */}
            <a
              href="/profile"
              title="Profil"
              className="flex items-center justify-center rounded-lg font-black"
              style={{ width: "36px", height: "36px", backgroundColor: "#000", color: "#FFE500", border: "2px solid #000", boxShadow: "2px 2px 0 #000", fontSize: "15px", flexShrink: 0, textDecoration: "none" }}
            >
              {session?.user?.name?.[0]?.toUpperCase() ?? session?.user?.email?.[0]?.toUpperCase() ?? "?"}
            </a>

            {/* Menu overflow */}
            <div className="relative">
                  <button
                    onClick={() => setShowMenu((v) => !v)}
                    title="Więcej"
                    className="flex items-center justify-center rounded-lg"
                    style={{ width: "36px", height: "36px", border: "2px solid transparent", color: "var(--foreground)" }}
                  >
                    <Menu size={20} />
                  </button>
                  {showMenu && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                      <div
                        className="absolute right-0 top-full mt-2 z-50 rounded-xl py-1"
                        style={{ backgroundColor: "var(--card, #fff)", border: "2px solid #000", boxShadow: "4px 4px 0 #000", minWidth: "180px" }}
                        onClick={() => setShowMenu(false)}
                      >
                        {[
                          { label: "Plan dnia", icon: <Zap size={16} />, onClick: () => setShowDailyPlan(true) },
                          { label: "Pracuj razem", icon: <Users size={16} />, onClick: () => setShowBodyDouble(true) },
                          { label: "AI Chat", icon: <Send size={16} />, onClick: () => setShowAIChat(true) },
                          { label: "Historia", icon: <CheckCircle2 size={16} />, href: "/history" },
                          { label: "Statystyki", icon: <TrendingUp size={16} />, href: "/stats" },
                          { label: "Ranking", icon: <Trophy size={16} />, href: "/leaderboard" },
                          { label: "Kalendarz", icon: <CalendarDays size={16} />, href: "/calendar" },
                          { label: "Nawyki", icon: <Flame size={16} />, href: "/habits" },
                          { label: "Raport AI", icon: <Sparkles size={16} />, href: "/weekly-report" },
                          { label: "Kosz zadań", icon: <Trash2 size={16} />, href: "/trash" },
                          { label: "Opinia", icon: <Star size={16} />, onClick: () => setShowReviewModal(true) },
                          { label: "Skróty (?)", icon: <span style={{ fontSize: "14px", fontWeight: 900 }}>?</span>, onClick: () => setShowShortcuts((v) => !v) },
                          { label: "Wyloguj", icon: <LogOut size={16} />, onClick: () => signOut({ callbackUrl: "/" }), danger: true },
                        ].map(({ label, icon, href, onClick, danger }: { label: string; icon: React.ReactNode; href?: string; onClick?: () => void; danger?: boolean }) => {
                          const style: React.CSSProperties = {
                            display: "flex", alignItems: "center", gap: "10px",
                            padding: "8px 16px", width: "100%", background: "none", border: "none",
                            cursor: "pointer", fontSize: "14px", fontWeight: 700,
                            color: danger ? "#FF6B6B" : "var(--foreground, #000)",
                            textDecoration: "none",
                          };
                          return href
                            ? <a key={label} href={href} style={style}>{icon}{label}</a>
                            : <button key={label} onClick={onClick} style={style}>{icon}{label}</button>;
                        })}
                      </div>
                    </>
                  )}
                </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <GuiltFreeBanner daysSince={stats.daysSinceLastActive} />
        <ADHDTip />
        <DailyChallenge />
        <EnergyTracker />
        <DistractionTracker />
        <TaskQueue />
        {/* Level bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Trophy size={18} strokeWidth={2.5} />
              <span className="font-black">Poziom {stats.level} — {getLevelTitle(stats.level)}</span>
            </div>
            <span className="text-sm font-bold" style={{ color: "#555" }}>
              {xpInCurrentLevel}/{xpForNext} XP
            </span>
          </div>
          <div className="w-full rounded-full" style={{ height: "14px", backgroundColor: "#e0e0e0", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${xpProgress}%`, backgroundColor: "#B8FF57", borderRight: xpProgress > 0 ? "2px solid #000" : "none" }}
            />
          </div>
        </div>

        {/* MAIN TASK VIEW */}
        {activeTask ? (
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
                {activeTask.tags?.[0] && (
                  <span className="nb-badge" style={{ backgroundColor: "#FFE500", fontSize: "0.65rem" }}>
                    #{activeTask.tags[0]}
                  </span>
                )}
                <span className="text-sm font-bold flex-1 text-right" style={{ color: "#555" }}>{activeTask.title}</span>
              </div>
              {activeTask.dueDate && (() => {
                const due = new Date(activeTask.dueDate);
                const now = new Date();
                const daysLeft = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                const color = daysLeft <= 0 ? "#FF6B6B" : daysLeft <= 1 ? "#FFB347" : daysLeft <= 3 ? "#FFE500" : "#e0e0e0";
                const label = daysLeft <= 0 ? "⏰ Termin minął!" : daysLeft === 1 ? "⚠️ Jutro deadline" : `📅 Za ${daysLeft} dni`;
                return (
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <div className="nb-badge" style={{ backgroundColor: color, border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}>
                      {label} — {due.toLocaleDateString("pl-PL", { day: "numeric", month: "short" })}
                    </div>
                    {daysLeft <= 0 && (
                      <button
                        className="nb-btn text-xs"
                        style={{ padding: "4px 10px", backgroundColor: "#fff", border: "2px solid #000" }}
                        onClick={async () => {
                          const res = await fetch("/api/tasks/reschedule", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ taskId: activeTask!.id }),
                          });
                          const d = await res.json();
                          if (d.newDate) { fetchTasks(); }
                        }}
                      >
                        🔄 Przesuń deadline
                      </button>
                    )}
                  </div>
                );
              })()}
              <div className="w-full rounded-full" style={{ height: "10px", backgroundColor: "#f0f0f0", border: "2px solid #000" }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, backgroundColor: "#00D4FF" }}
                />
              </div>
            </div>

            {/* Current Step */}
            {currentStep ? (
              <div
                className="nb-card p-6"
                style={{
                  backgroundColor: doneAnim ? "#B8FF57" : "#fff",
                  transition: "background-color 300ms",
                }}
              >
                <p className="text-sm font-bold mb-2" style={{ color: "#555" }}>Teraz zrób:</p>
                <h2 className="text-2xl font-black mb-2">{currentStep.title}</h2>
                {/* Sticky note */}
                <div className="mb-4">
                  {!stepNoteOpen ? (
                    <button
                      onClick={() => { setStepNote(currentStep.notes ?? ""); setStepNoteOpen(true); }}
                      className="text-xs font-bold"
                      style={{ color: "#aaa", background: "none", border: "none", cursor: "pointer", padding: 0 }}
                    >
                      {currentStep.notes ? `📝 ${currentStep.notes.slice(0, 60)}${currentStep.notes.length > 60 ? "…" : ""}` : "+ dodaj notatkę"}
                    </button>
                  ) : (
                    <div
                      style={{
                        backgroundColor: "#FFFACC",
                        border: "2px solid #000",
                        boxShadow: "2px 2px 0px #000",
                        borderRadius: "8px",
                        padding: "10px",
                      }}
                    >
                      <textarea
                        autoFocus
                        value={stepNote}
                        onChange={(e) => setStepNote(e.target.value)}
                        placeholder="Twoje notatki do tego kroku…"
                        rows={3}
                        style={{
                          width: "100%",
                          background: "transparent",
                          border: "none",
                          outline: "none",
                          fontSize: "0.85rem",
                          fontFamily: "inherit",
                          resize: "none",
                        }}
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={async () => {
                            setStepNoteSaving(true);
                            await fetch(`/api/tasks/${currentStep.id}/notes`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ notes: stepNote }),
                            });
                            setTasks((prev) => prev.map((t) => ({
                              ...t,
                              subtasks: t.subtasks.map((s) =>
                                s.id === currentStep.id ? { ...s, notes: stepNote } : s
                              ),
                            })));
                            setStepNoteOpen(false);
                            setStepNoteSaving(false);
                          }}
                          className="nb-btn nb-btn-primary"
                          style={{ padding: "4px 12px", fontSize: "0.8rem" }}
                          disabled={stepNoteSaving}
                        >
                          {stepNoteSaving ? "…" : "Zapisz"}
                        </button>
                        <button
                          onClick={() => setStepNoteOpen(false)}
                          className="nb-btn nb-btn-ghost"
                          style={{ padding: "4px 12px", fontSize: "0.8rem" }}
                        >
                          Anuluj
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                {/* Live timer */}
                <div className="flex items-center gap-3 mb-5">
                  <span className="font-black text-lg" style={{ fontVariantNumeric: "tabular-nums", color: stepSeconds > (currentStep.estimatedMinutes ?? 999) * 60 ? "#FF6B6B" : "#000" }}>
                    ⏱ {String(Math.floor(stepSeconds / 60)).padStart(2, "0")}:{String(stepSeconds % 60).padStart(2, "0")}
                  </span>
                  {currentStep.estimatedMinutes && (
                    <span className="text-xs font-bold" style={{ color: "#aaa" }}>/ ~{currentStep.estimatedMinutes} min</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <button
                    onClick={() => handleStepDone(activeTask.id, currentStep.id, currentStep.estimatedMinutes)}
                    className="nb-btn nb-btn-primary"
                    style={{ padding: "14px" }}
                  >
                    <CheckCircle2 size={20} /> Zrobione!
                  </button>
                  <button
                    onClick={() => handleStepSkip(currentStep.id)}
                    className="nb-btn nb-btn-ghost"
                    style={{ padding: "14px" }}
                  >
                    <SkipForward size={18} /> Pomiń
                  </button>
                </div>
                <button
                  onClick={() => setShowFocusMode(true)}
                  className="nb-btn w-full justify-center mb-3"
                  style={{ padding: "11px", backgroundColor: "#0a0a0a", color: "#B8FF57", border: "3px solid #000", boxShadow: "3px 3px 0px #000", fontWeight: 900 }}
                >
                  🎯 Tryb Fokus <span style={{ fontSize: "0.75rem", opacity: 0.6, marginLeft: "6px" }}>[F]</span>
                </button>
                <button
                  onClick={() => handleSubstep(currentStep.id)}
                  disabled={splitting}
                  className="nb-btn nb-btn-ghost w-full justify-center"
                  style={{ padding: "10px", fontSize: "0.85rem", borderStyle: "dashed" }}
                >
                  {splitting
                    ? <><Loader2 size={15} className="animate-spin" /> AI rozbija krok&hellip;</>
                    : <>🔨 Za trudne &mdash; rozbij na mniejsze</>}
                </button>
                <div className="flex items-center justify-center gap-3 mt-3">
                  {[
                    { key: "D", label: "Zrobione" },
                    { key: "S", label: "Pomiń" },
                    { key: "T", label: "Timer" },
                    { key: "F", label: "Fokus" },
                    { key: "N", label: "Nowe" },
                  ].map(({ key, label }) => (
                    <span key={key} className="flex items-center gap-1" style={{ fontSize: "0.7rem", color: "#888" }}>
                      <kbd style={{
                        display: "inline-flex", alignItems: "center", justifyContent: "center",
                        width: "18px", height: "18px", borderRadius: "4px", fontSize: "0.65rem",
                        fontFamily: "monospace", fontWeight: 900,
                        backgroundColor: "#f0f0f0", border: "1.5px solid #bbb",
                        boxShadow: "0 1px 0 #aaa",
                      }}>{key}</kbd>
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="nb-card p-8 text-center" style={{ backgroundColor: "#B8FF57" }}>
                <div className="text-5xl mb-3">🎉</div>
                <h2 className="text-2xl font-black mb-2">Zadanie ukończone!</h2>
                <p className="font-medium mb-4" style={{ color: "#333" }}>Świetna robota! Zdobyłeś XP!</p>
                <button
                  onClick={() => fetchTasks()}
                  className="nb-btn nb-btn-dark"
                >
                  <ChevronRight size={18} /> Następne zadanie
                </button>
              </div>
            )}

            {/* Other steps preview — drag & drop */}
            {totalSteps > 1 && (
              <div className="mt-4 nb-card p-4" style={{ backgroundColor: "#f9f8e8" }}>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-bold" style={{ color: "#555" }}>
                    NASTĘPNE KROKI
                    <span style={{ fontWeight: 400, opacity: 0.5 }}> — przeciągnij ⠿ by zmienić kolejność</span>
                  </p>
                  {reorderSaved && (
                    <span className="text-xs font-black" style={{ color: "#22c55e" }}>✓ Zapisano</span>
                  )}
                </div>
                {activeTask.subtasks
                  .filter((s) => s.status === "PENDING" && s.id !== currentStep?.id)
                  .sort((a, b) => a.order - b.order)
                  .map((s, idx) => {
                    const isDragging = draggedStepId === s.id;
                    const isOver = dragOverStepId === s.id && !isDragging;
                    return (
                      <div
                        key={s.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedStepId(s.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => { setDraggedStepId(null); setDragOverStepId(null); }}
                        onDragOver={(e) => { e.preventDefault(); setDragOverStepId(s.id); }}
                        onDragLeave={() => setDragOverStepId(null)}
                        onDrop={() => {
                          if (draggedStepId && draggedStepId !== s.id) handleReorderSteps(activeTask.id, draggedStepId, s.id);
                          setDraggedStepId(null);
                          setDragOverStepId(null);
                        }}
                        className="flex items-center gap-2 mb-2 rounded-lg"
                        style={{
                          padding: "8px 10px",
                          cursor: isDragging ? "grabbing" : "grab",
                          opacity: isDragging ? 0.4 : 1,
                          backgroundColor: isOver ? "#FFE500" : "#fff",
                          border: isOver ? "2px dashed #000" : "2px solid #e0e0e0",
                          boxShadow: isOver ? "2px 2px 0px #000" : "none",
                          transition: "background-color 100ms, border 100ms, box-shadow 100ms",
                          userSelect: "none",
                        }}
                      >
                        <span className="font-black text-xs" style={{ color: "#bbb", minWidth: "16px" }}>{idx + 2}</span>
                        <span style={{ fontSize: "14px", opacity: 0.35, cursor: "grab", flexShrink: 0 }}>⠿</span>
                        <span className="text-sm font-medium flex-1">{s.title}</span>
                        {s.estimatedMinutes && (
                          <span className="text-xs font-bold" style={{ color: "#888" }}>{s.estimatedMinutes}min</span>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        ) : (
          /* No active task */
          allTasksDone ? (
            <div className="nb-card p-10 text-center" style={{ backgroundColor: "#B8FF57" }}>
              <div className="text-6xl mb-3">🏆</div>
              <h2 className="text-3xl font-black mb-1">Dzień ogarnięty!</h2>
              <p className="font-bold mb-6" style={{ color: "#333" }}>Wszystkie zadania zrobione</p>
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="nb-card p-4 text-center" style={{ backgroundColor: "#FFE500" }}>
                  <p className="text-3xl font-black">{stepsCompletedToday}</p>
                  <p className="text-xs font-black" style={{ color: "#555" }}>KROKÓW</p>
                </div>
                <div className="nb-card p-4 text-center" style={{ backgroundColor: "#fff" }}>
                  <p className="text-3xl font-black">{stats.streakDays}</p>
                  <p className="text-xs font-black" style={{ color: "#555" }}>PASSOWYCH DNI</p>
                </div>
                <div className="nb-card p-4 text-center" style={{ backgroundColor: "#00D4FF" }}>
                  <p className="text-3xl font-black">{stats.totalXP}</p>
                  <p className="text-xs font-black" style={{ color: "#555" }}>ŁĄCZNE XP</p>
                </div>
              </div>
              <button
                onClick={() => { setAllTasksDone(false); setShowAddTask(true); }}
                className="nb-btn nb-btn-dark w-full justify-center"
              >
                <Plus size={20} /> Dodaj kolejne zadanie
              </button>
            </div>
          ) : (
            <div className="nb-card p-10 text-center" style={{ backgroundColor: "#fff" }}>
              <div className="text-5xl mb-4">✨</div>
              <h2 className="text-2xl font-black mb-2">Czyste konto!</h2>
              <p className="font-medium mb-6" style={{ color: "#555" }}>
                Dodaj zadanie, AI rozbije je na małe kroki.
              </p>
              <button
                onClick={() => setShowAddTask(true)}
                className="nb-btn nb-btn-primary"
              >
                <Plus size={20} /> Dodaj zadanie
              </button>
            </div>
          )
        )}

        {/* ADD TASK FAB + CRISIS */}
        <div className="flex gap-3 mt-6">
          {!showAddTask && (
            <button
              onClick={() => setShowAddTask(true)}
              className="nb-btn nb-btn-dark flex-1 justify-center"
            >
              <Plus size={20} /> Nowe zadanie
            </button>
          )}
          <button
            onClick={() => setShowCrisis(true)}
            className="nb-btn nb-btn-coral justify-center"
            style={{ padding: "12px 16px" }}
            title="Tryb Kryzysowy"
            aria-label="Tryb Kryzysowy"
          >
            🚨
          </button>
          <button
            onClick={() => setShowShutdown(true)}
            className="nb-btn justify-center"
            style={{ padding: "12px 16px", backgroundColor: "#B8FF57" }}
            title="Shutdown Ritual"
            aria-label="Shutdown Ritual"
          >
            🌙
          </button>
        </div>
      </main>

      {/* ADD TASK MODAL */}
      {showAddTask && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => { setShowAddTask(false); setPendingSteps([]); setNewTaskTitle(""); setSuggestedPriority(null); setSelectedPriority(null); setNewTaskDueDate(""); setShowTemplates(false); setSelectedProjectId(null); }}
        >
          <div className="nb-card p-6 w-full max-w-lg" style={{ backgroundColor: "#fff" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-black">Nowe zadanie</h3>
              <button onClick={() => { setShowAddTask(false); setPendingSteps([]); setNewTaskTitle(""); setSuggestedPriority(null); setSelectedPriority(null); setNewTaskDueDate(""); setShowTemplates(false); setSelectedProjectId(null); }} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }}>
                <X size={20} />
              </button>
            </div>

            {/* Limit error */}
            {limitError && (
              <div className="mb-4 p-3 rounded-xl font-bold text-sm" style={{ backgroundColor: "#FF6B6B", border: "2px solid #000", boxShadow: "3px 3px 0px #000" }}>
                🚫 {limitError}
              </div>
            )}

            {/* Templates picker */}
            <div className="mb-4">
              <button
                onClick={() => setShowTemplates((v) => !v)}
                className="text-xs font-black flex items-center gap-1"
                style={{ color: "#555", background: "none", border: "none", cursor: "pointer", padding: 0 }}
              >
                {showTemplates ? "▲" : "▼"} Wybierz szablon (opcjonalnie)
              </button>
              {showTemplates && (
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {TASK_TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setNewTaskTitle(t.title);
                        setSelectedPriority(t.priority);
                        setTaskTag(t.tag);
                        setPendingSteps(t.steps);
                        setShowTemplates(false);
                      }}
                      className="nb-btn flex-col gap-1"
                      style={{ padding: "8px 4px", fontSize: "0.72rem", backgroundColor: "#f9f8e8", border: "2px solid #ccc", fontWeight: 700, lineHeight: 1.2 }}
                    >
                      <span style={{ fontSize: "1.4rem" }}>{t.emoji}</span>
                      {t.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Project picker */}
            {projects.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-bold mb-2" style={{ color: "#555" }}>Projekt (opcjonalnie)</p>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setSelectedProjectId(null)}
                    className="nb-badge cursor-pointer"
                    style={{
                      backgroundColor: selectedProjectId === null ? "#000" : "#f0f0f0",
                      color: selectedProjectId === null ? "#fff" : "#000",
                      border: selectedProjectId === null ? "2px solid #000" : "2px solid #ccc",
                      boxShadow: selectedProjectId === null ? "2px 2px 0px #000" : "none",
                    }}
                  >
                    Brak
                  </button>
                  {projects.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedProjectId(p.id)}
                      className="nb-badge cursor-pointer"
                      style={{
                        backgroundColor: selectedProjectId === p.id ? p.color : "#f0f0f0",
                        border: selectedProjectId === p.id ? "2px solid #000" : "2px solid #ccc",
                        boxShadow: selectedProjectId === p.id ? "2px 2px 0px #000" : "none",
                        fontWeight: selectedProjectId === p.id ? 900 : 600,
                      }}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mood picker */}
            <div className="mb-4">
              <p className="text-sm font-bold mb-2">Jak się czujesz?</p>
              <div className="flex gap-2">
                {(["great", "ok", "bad"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMood(m)}
                    className="nb-btn flex-1 justify-center"
                    style={{
                      padding: "8px",
                      fontSize: "0.85rem",
                      backgroundColor: mood === m ? "#FFE500" : "#fff",
                    }}
                  >
                    {m === "great" ? "😄 Super" : m === "ok" ? "😐 Średnio" : "😔 Słabo"}
                  </button>
                ))}
              </div>
            </div>

            {/* Due date */}
            <div className="mb-3">
              <p className="text-xs font-bold mb-1" style={{ color: "#555" }}>Termin (opcjonalnie)</p>
              <input
                type="date"
                value={newTaskDueDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setNewTaskDueDate(e.target.value)}
                className="nb-input"
                style={{ fontSize: "0.9rem" }}
              />
            </div>

            {/* Recurring rule */}
            <div className="mb-3">
              <p className="text-xs font-bold mb-2" style={{ color: "#555" }}>Powtarzanie</p>
              <div className="flex gap-2 flex-wrap">
                {([null, "daily", "workdays", "weekly"] as const).map((r) => {
                  const labels: Record<string, string> = { daily: "Codziennie", workdays: "Pon–Pt", weekly: "Co tydzień" };
                  const isSelected = recurringRule === r;
                  return (
                    <button
                      key={r ?? "none"}
                      onClick={() => setRecurringRule(r)}
                      className="nb-badge cursor-pointer"
                      style={{
                        backgroundColor: isSelected ? "#00D4FF" : "#f0f0f0",
                        border: isSelected ? "2px solid #000" : "2px solid #ccc",
                        boxShadow: isSelected ? "2px 2px 0px #000" : "none",
                        fontWeight: isSelected ? 900 : 600,
                      }}
                    >
                      {r === null ? "Brak" : labels[r]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Task input with voice */}
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => {
                  setNewTaskTitle(e.target.value);
                  setSuggestedPriority(null);
                  if (priorityDebounceRef.current) clearTimeout(priorityDebounceRef.current);
                  if (e.target.value.trim().length > 5) {
                    priorityDebounceRef.current = setTimeout(async () => {
                      const res = await fetch("/api/suggest-priority", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ title: e.target.value }),
                      });
                      const d = await res.json();
                      setSuggestedPriority(d);
                      if (!selectedPriority) setSelectedPriority(d.priority);
                    }, 800);
                  }
                }}
                onKeyDown={(e) => e.key === "Enter" && !pendingSteps.length && handleDecompose()}
                placeholder="np. Napisz raport z biologii lub 🎤"
                className="nb-input flex-1"
                autoFocus
              />
              <VoiceInputButton
                onTranscript={(text) => setNewTaskTitle((prev) => prev + " " + text)}
                disabled={decomposing}
              />
            </div>

            {/* Priority suggestion */}
            {suggestedPriority && (
              <div className="mb-4">
                <p className="text-xs font-bold mb-2" style={{ color: "#555" }}>Priorytet (AI sugeruje):</p>
                <div className="flex gap-2 flex-wrap">
                  {(["LOW", "MEDIUM", "HIGH", "URGENT"] as const).map((p) => {
                    const colors: Record<string, string> = { LOW: "#e0e0e0", MEDIUM: "#FFE500", HIGH: "#FF6B6B", URGENT: "#000" };
                    const labels: Record<string, string> = { LOW: "Niski", MEDIUM: "Średni", HIGH: "Wysoki", URGENT: "🚨 Pilne" };
                    const isSelected = (selectedPriority ?? suggestedPriority.priority) === p;
                    const isAI = suggestedPriority.priority === p;
                    return (
                      <button
                        key={p}
                        onClick={() => setSelectedPriority(p)}
                        className="nb-badge cursor-pointer"
                        style={{
                          backgroundColor: isSelected ? colors[p] : "#f0f0f0",
                          color: p === "URGENT" && isSelected ? "#FFE500" : "#000",
                          border: isSelected ? "2px solid #000" : "2px solid #ccc",
                          boxShadow: isSelected ? "2px 2px 0px #000" : "none",
                          fontWeight: isSelected ? 900 : 600,
                        }}
                      >
                        {labels[p]}{isAI && !isSelected ? " ✦" : ""}
                      </button>
                    );
                  })}
                </div>
                {suggestedPriority.reason && (
                  <p className="text-xs font-medium mt-1" style={{ color: "#777" }}>✦ AI: {suggestedPriority.reason}</p>
                )}
              </div>
            )}

            {/* Pending steps preview */}
            {pendingSteps.length > 0 && (
              <div className="mb-4 p-4 rounded-xl" style={{ backgroundColor: "#f0fff0", border: "2px solid #000" }}>
                <p className="text-xs font-black mb-3 flex items-center gap-1">
                  <Sparkles size={14} /> AI ROZBIŁ NA {pendingSteps.length} KROKÓW:
                </p>
                {pendingSteps.map((s, i) => (
                  <div key={i} className="flex items-center gap-2 mb-2">
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-black" style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}>{i + 1}</span>
                    <span className="text-sm font-medium flex-1">{s.title}</span>
                    <span className="text-xs font-bold" style={{ color: "#555" }}>{s.estimatedMinutes}min</span>
                  </div>
                ))}
              </div>
            )}

            {decomposing && (
              <div className="flex items-center gap-2 mb-4 font-medium" style={{ color: "#555" }}>
                <Loader2 size={18} className="animate-spin" />
                AI rozbija zadanie...
              </div>
            )}

            <div className="flex gap-3">
              {!pendingSteps.length ? (
                <>
                  <button
                    onClick={handleDecompose}
                    disabled={!newTaskTitle.trim() || decomposing}
                    className="nb-btn nb-btn-primary flex-1 justify-center"
                  >
                    <Sparkles size={18} /> Rozbij z AI
                  </button>
                  <button
                    onClick={handleAddTask}
                    disabled={!newTaskTitle.trim()}
                    className="nb-btn nb-btn-ghost"
                  >
                    <AlertCircle size={16} /> Bez AI
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleAddTask}
                    className="nb-btn nb-btn-primary flex-1 justify-center"
                  >
                    <CheckCircle2 size={18} /> Dodaj zadanie
                  </button>
                  <button
                    onClick={handleDecompose}
                    disabled={decomposing}
                    className="nb-btn nb-btn-ghost"
                  >
                    Generuj ponownie
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI CHAT */}
      {showAIChat && <AIChat onClose={() => setShowAIChat(false)} />}

      {/* BODY DOUBLING */}
      {showBodyDouble && <BodyDoubling onClose={() => setShowBodyDouble(false)} />}

      {/* AI DAILY PLAN */}
      {showDailyPlan && <AIDailyPlan onClose={() => setShowDailyPlan(false)} />}

      {/* FOCUS MODE */}
      {showFocusMode && currentStep && activeTask && (
        <FocusMode
          stepTitle={currentStep.title}
          stepEstimatedMinutes={currentStep.estimatedMinutes}
          taskTitle={activeTask.title}
          completedSteps={completedSteps}
          totalSteps={totalSteps}
          onDone={() => {
            setShowFocusMode(false);
            handleStepDone(activeTask.id, currentStep.id, currentStep.estimatedMinutes);
          }}
          onSkip={() => {
            setShowFocusMode(false);
            handleStepSkip(currentStep.id);
          }}
          onClose={() => setShowFocusMode(false)}
        />
      )}

      {/* CRISIS MODE */}
      {showCrisis && (
        <CrisisMode
          onClose={() => setShowCrisis(false)}
          onPlanCreated={async (title, steps) => {
            await fetch("/api/tasks", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ title, steps }),
            });
            fetchTasks();
          }}
        />
      )}

      {/* SHUTDOWN RITUAL */}
      {showShutdown && <ShutdownRitual onClose={() => setShowShutdown(false)} />}

      {/* DAILY CHECK-IN */}
      {showCheckin && (
        <DailyCheckin
          onClose={() => setShowCheckin(false)}
          onComplete={() => setShowCheckin(false)}
        />
      )}

      {/* LEVEL UP MODAL */}
      {levelUpData && (
        <LevelUpModal level={levelUpData} onClose={() => setLevelUpData(null)} />
      )}

      {/* REVIEW MODAL */}
      {showReviewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setShowReviewModal(false)}
        >
          <div className="nb-card w-full max-w-md p-6 bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-black">Twoja opinia</h2>
              <button onClick={() => setShowReviewModal(false)} className="nb-btn nb-btn-ghost p-1">
                <X size={20} />
              </button>
            </div>

            {reviewSent ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: "#B8FF57", border: "3px solid #000", boxShadow: "3px 3px 0 #000" }}>
                  <Send size={28} />
                </div>
                <p className="font-black text-lg mb-2">Dziękujemy!</p>
                <p className="text-sm font-medium" style={{ color: "#555" }}>Twoja opinia została wysłana i czeka na zatwierdzenie.</p>
                <button
                  onClick={() => { setShowReviewModal(false); setReviewSent(false); setReviewForm({ name: "", age: "", tag: "", text: "", stars: 5 }); }}
                  className="nb-btn mt-6"
                  style={{ backgroundColor: "#FFE500" }}
                >
                  Zamknij
                </button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setReviewSubmitting(true);
                  const res = await fetch("/api/reviews", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(reviewForm),
                  });
                  setReviewSubmitting(false);
                  if (res.ok) setReviewSent(true);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black mb-1">Imię / pseudonim *</label>
                    <input
                      required
                      value={reviewForm.name}
                      onChange={(e) => setReviewForm(f => ({ ...f, name: e.target.value }))}
                      className="nb-input w-full"
                      placeholder="np. Ania"
                      maxLength={30}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black mb-1">Wiek (opcjonalnie)</label>
                    <input
                      value={reviewForm.age}
                      onChange={(e) => setReviewForm(f => ({ ...f, age: e.target.value }))}
                      className="nb-input w-full"
                      placeholder="np. 24"
                      maxLength={10}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black mb-1">Tag (opcjonalnie)</label>
                  <input
                    value={reviewForm.tag}
                    onChange={(e) => setReviewForm(f => ({ ...f, tag: e.target.value }))}
                    className="nb-input w-full"
                    placeholder="np. studentka ADHD"
                    maxLength={30}
                  />
                </div>

                <div>
                  <label className="block text-xs font-black mb-1">Opinia * (max 500 znaków)</label>
                  <textarea
                    required
                    value={reviewForm.text}
                    onChange={(e) => setReviewForm(f => ({ ...f, text: e.target.value }))}
                    className="nb-input w-full"
                    rows={4}
                    placeholder="Jak Questly Ci pomaga?"
                    maxLength={500}
                  />
                  <p className="text-xs font-medium mt-1" style={{ color: "#888" }}>{reviewForm.text.length}/500</p>
                </div>

                <div>
                  <label className="block text-xs font-black mb-2">Ocena</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setReviewForm(f => ({ ...f, stars: n }))}
                        className="w-10 h-10 rounded-lg flex items-center justify-center transition-all"
                        style={{
                          border: "2px solid #000",
                          boxShadow: n <= reviewForm.stars ? "2px 2px 0 #000" : "none",
                          backgroundColor: n <= reviewForm.stars ? "#FFE500" : "#f0f0f0",
                        }}
                      >
                        <Star size={18} fill={n <= reviewForm.stars ? "#000" : "none"} strokeWidth={2} />
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitting || !reviewForm.name.trim() || !reviewForm.text.trim()}
                  className="nb-btn w-full"
                  style={{ backgroundColor: "#B8FF57" }}
                >
                  {reviewSubmitting ? <Loader2 size={18} className="animate-spin" /> : <><Send size={18} className="mr-2" /> Wyślij opinię</>}
                </button>

                <p className="text-xs font-medium text-center" style={{ color: "#888" }}>
                  Twoja opinia pojawi się na stronie głównej po zatwierdzeniu przez administratora.
                </p>
              </form>
            )}
          </div>
        </div>
      )}

      {/* BONUS XP TOASTS */}
      {bonusToasts.length > 0 && (
        <div style={{ position: "fixed", bottom: "100px", left: "50%", transform: "translateX(-50%)", zIndex: 299, display: "flex", flexDirection: "column", gap: "6px", alignItems: "center" }}>
          {bonusToasts.map((msg, i) => (
            <div key={i} style={{
              backgroundColor: "#FFE500",
              border: "2px solid #000",
              borderRadius: "12px",
              padding: "6px 14px",
              fontWeight: 900,
              fontSize: "0.85rem",
              boxShadow: "3px 3px 0px #000",
              animation: "achievementPop 0.3s cubic-bezier(0.34,1.56,0.64,1)",
              whiteSpace: "nowrap",
            }}>{msg}</div>
          ))}
        </div>
      )}

      {/* ACHIEVEMENT TOAST */}
      {achievementToast && (
        <div
          style={{
            position: "fixed",
            bottom: "32px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 300,
            backgroundColor: achievementToast.color,
            border: "3px solid #000",
            borderRadius: "16px",
            padding: "14px 20px",
            boxShadow: "5px 5px 0px #000",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            minWidth: "280px",
            animation: "achievementPop 0.4s cubic-bezier(0.34,1.56,0.64,1)",
          }}
        >
          <span style={{ fontSize: "2rem" }}>{achievementToast.emoji}</span>
          <div>
            <p className="font-black text-sm">Nowa odznaka!</p>
            <p className="font-black">{achievementToast.title}</p>
            <p className="font-medium text-xs" style={{ color: "#444" }}>{achievementToast.description}</p>
          </div>
        </div>
      )}

      {/* ONBOARDING */}
      {showOnboarding && (
        <OnboardingWizard
          userName={session?.user?.name?.split(" ")[0] ?? session?.user?.email?.split("@")[0] ?? "Hej"}
          onComplete={(firstTaskTitle) => {
            setShowOnboarding(false);
            if (firstTaskTitle) {
              setNewTaskTitle(firstTaskTitle);
              setShowAddTask(true);
            }
          }}
        />
      )}

      {/* ULTRA FOCUS */}
      {showUltraFocus && currentStep && (
        <UltraFocus
          stepTitle={currentStep.title}
          taskTitle={activeTask?.title ?? ""}
          completedSteps={completedSteps}
          totalSteps={totalSteps}
          onDone={() => { setShowUltraFocus(false); handleStepDone(currentStep.id, activeTask!.id); }}
          onClose={() => setShowUltraFocus(false)}
        />
      )}

      {/* SHORTCUTS MODAL */}
      {showShortcuts && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-6 sm:pb-0"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setShowShortcuts(false)}
        >
          <div className="nb-card w-full max-w-sm p-6" style={{ backgroundColor: "#fff" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-black">Skróty klawiszowe</h3>
              <button onClick={() => setShowShortcuts(false)} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }}>
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              {[
                { key: "N", desc: "Nowe zadanie" },
                { key: "F", desc: "Focus Mode (gdy jest krok)" },
                { key: "C", desc: "Daily Check-in" },
                { key: "?", desc: "Pokaż / ukryj ten panel" },
                { key: "Esc", desc: "Zamknij" },
              ].map(({ key, desc }) => (
                <div key={key} className="flex items-center gap-3">
                  <kbd className="font-black text-sm px-2.5 py-1 rounded" style={{ backgroundColor: "#FFE500", border: "2px solid #000", boxShadow: "2px 2px 0 #000", minWidth: "40px", textAlign: "center" }}>
                    {key}
                  </kbd>
                  <span className="font-medium text-sm">{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
