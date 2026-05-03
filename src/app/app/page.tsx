"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import confetti from "canvas-confetti";
import { useTimer } from "@/hooks/useTimer";
import { useTaskManager } from "@/hooks/useTaskManager";
import { useUserStats } from "@/hooks/useUserStats";
import { useUserPlan } from "@/hooks/useUserPlan";

// Eager-loaded core components (always needed)
import { GuiltFreeBanner } from "@/components/GuiltFreeBanner";
import { SmartSuggestions } from "@/components/SmartSuggestions";
import { AchievementProgressWidget } from "@/components/AchievementProgress";
import { KofiBanner } from "@/components/KofiBanner";
import { ADHDTip } from "@/components/ADHDTip";
import { DailyChallenge } from "@/components/DailyChallenge";
import { EnergyTracker } from "@/components/EnergyTracker";
import { DistractionTracker } from "@/components/DistractionTracker";
import { TaskQueue } from "@/components/TaskQueue";
import { PomodoroTimer } from "@/components/PomodoroTimer";
import { Header, LevelBar, ActiveTaskCard, AddTaskModal } from "@/components/task-dashboard";

// Subkomponenty
import { ModalOrchestrator } from "./_components/ModalOrchestrator";
import { ToastManager } from "./_components/ToastManager";
import { ShortcutsModal } from "./_components/ShortcutsModal";

import type { Task, Step } from "@/types/entities";

export default function AppPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Custom hooks for state management
  const planInfo = useUserPlan();

  const [timerState, timerActions] = useTimer(() => {
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.5 }, colors: ["#FFE500", "#B8FF57", "#00D4FF"] });
  });
  const [taskState, taskActions] = useTaskManager();
  const [statsState, statsActions] = useUserStats();

  // UI State (modals, visibility)
  const [showOnboarding, setShowOnboarding] = useState(false);
  const hasCheckedOnboardingRef = useRef(false);
  const onboardingDismissedRef = useRef(false);
  const checkinDismissedRef = useRef(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [showCheckin, setShowCheckin] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [showShutdown, setShowShutdown] = useState(false);
  const [showFocusMode, setShowFocusMode] = useState(false);
  const [showUltraFocus, setShowUltraFocus] = useState(false);
  const [showDailyPlan, setShowDailyPlan] = useState(false);
  const [showBodyDouble, setShowBodyDouble] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showBuddyNudge, setShowBuddyNudge] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showBrainMode, setShowBrainMode] = useState(false);
  const [highlightedTaskId, setHighlightedTaskId] = useState<string | null>(null);

  // Redirect to submit-review when review button clicked
  const handleReview = useCallback(() => {
    router.push("/submit-review");
  }, [router]);

  // Achievement/XP feedback state
  const [xpPop, setXpPop] = useState<number | null>(null);
  const [levelUpData, setLevelUpData] = useState<number | null>(null);
  const [allTasksDone, setAllTasksDone] = useState(false);
  const [achievementToast, setAchievementToast] = useState<{ title: string; emoji: string } | null>(null);
  const [timeCompare, setTimeCompare] = useState<{ actual: number; estimated: number | null } | null>(null);

  // Derived state
  const activeTask = taskState.tasks.find((t: Task) => t.status !== "DONE" && t.status !== "SKIPPED");
  const currentStep = activeTask?.subtasks.find((s: Step) => s.status === "PENDING");
  const completedSteps = activeTask?.subtasks.filter((s: Step) => s.status === "DONE").length ?? 0;
  const totalSteps = activeTask?.subtasks.length ?? 0;

  // Initialize data on auth - refs track dismissal only in current session (no sessionStorage for security)
  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status === "authenticated") {
      taskActions.fetchTasks();
      statsActions.fetchStats();
      statsActions.fetchFreezeStatus();

      if (!hasCheckedOnboardingRef.current) {
        hasCheckedOnboardingRef.current = true;
        fetch("/api/user/onboarding")
          .then((r) => r.json())
          .then((d) => { if (!d.onboardingDone && !onboardingDismissedRef.current) setShowOnboarding(true); })
          .catch(console.error);
      }

      const params = new URLSearchParams(window.location.search);
      const action = params.get("action");
      const targetTaskId = params.get("task");
      if (action === "new") {
        setTimeout(() => setShowAddTask(true), 500);
      }
      if (targetTaskId) {
        setHighlightedTaskId(targetTaskId);
        setTimeout(() => {
          const el = document.getElementById(`task-${targetTaskId}`);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(() => setHighlightedTaskId(null), 3000);
        }, 800);
      }
      if (action === "crisis") {
        setTimeout(() => setShowCrisis(true), 500);
      } else if (!checkinDismissedRef.current) {
        fetch("/api/user/checkin")
          .then((r) => r.json())
          .then((d) => { if (!d.done && !checkinDismissedRef.current) setTimeout(() => setShowCheckin(true), 800); });
      }
    }
  }, [status, router]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handlers - memoized to prevent child component re-renders
  const handleStepDone = useCallback(async (taskId: string, stepId: string, estimatedMinutes?: number | null, actualSeconds?: number, note?: string) => {
    const result = await taskActions.completeStep(taskId, stepId, actualSeconds ?? 0, note);

    if (!result) return;

    if (estimatedMinutes !== undefined && estimatedMinutes !== null) {
      const actualMinutes = actualSeconds ? Math.round(actualSeconds / 60) : 0;
      setTimeCompare({ actual: actualMinutes, estimated: estimatedMinutes });
      setTimeout(() => setTimeCompare(null), 4000);
    }

    setXpPop(result.xpGained);
    statsActions.incrementStepsToday();
    setTimeout(() => setXpPop(null), 1500);

    if (result.levelUp && result.newLevel !== undefined) {
      setTimeout(() => setLevelUpData(result.newLevel as number), 600);
    }

    if (result.isTaskComplete) {
      setAllTasksDone(true);
      confetti({ particleCount: 200, spread: 120, origin: { y: 0.5 }, colors: ["#FFE500", "#FF6B6B", "#00D4FF", "#B8FF57"] });
      setTimeout(() => confetti({ particleCount: 150, spread: 80, origin: { x: 0.1, y: 0.6 }, colors: ["#FFE500", "#B8FF57"] }), 400);
      setTimeout(() => confetti({ particleCount: 150, spread: 80, origin: { x: 0.9, y: 0.6 }, colors: ["#00D4FF", "#FF6B6B"] }), 700);
    }

    const [, ach] = await Promise.all([statsActions.fetchStats(), statsActions.checkAchievements()]);
    if (ach.newAchievements.length > 0) {
      setAchievementToast({ title: ach.newAchievements[0].title, emoji: ach.newAchievements[0].emoji });
      setTimeout(() => setAchievementToast(null), 4000);
    }
  }, [taskActions, statsActions]);

  const handleStepSkip = useCallback(async (stepId: string) => {
    await taskActions.skipStep(stepId);
  }, [taskActions]);

  const handleTimerToggle = useCallback(() => {
    setShowTimer((prev) => {
      if (prev) {
        timerActions.close();
        return false;
      }
      return true;
    });
  }, [timerActions]);

  const handleCreateTask = useCallback(async (data: {
    title: string;
    mood: "great" | "ok" | "bad";
    dueDate?: string;
    priority?: string;
    projectId?: string;
    steps?: { title: string; estimatedMinutes: number }[];
    tag?: string;
    queue?: boolean;
    recurringRule?: string;
  }) => {
    const success = await taskActions.createTask({ ...data });
    if (success) {
      setShowAddTask(false);
    }
  }, [taskActions]);

  const handleDecompose = useCallback(async (title: string, mood: "great" | "ok" | "bad", dueDate?: string) => {
    return await taskActions.decomposeTask(title, mood, dueDate);
  }, [taskActions]);

  // Refs for keyboard shortcuts to avoid effect re-registration
  const modalStatesRef = useRef({ showAddTask, showTimer, showCheckin, showCrisis, showFocusMode, showUltraFocus });
  const taskRef = useRef({ currentStep, activeTask });
  const handlersRef = useRef({ handleStepDone, handleStepSkip });

  useEffect(() => {
    modalStatesRef.current = { showAddTask, showTimer, showCheckin, showCrisis, showFocusMode, showUltraFocus };
  }, [showAddTask, showTimer, showCheckin, showCrisis, showFocusMode, showUltraFocus]);

  useEffect(() => {
    taskRef.current = { currentStep, activeTask };
  }, [currentStep, activeTask]);

  useEffect(() => {
    handlersRef.current = { handleStepDone, handleStepSkip };
  }, [handleStepDone, handleStepSkip]);

  // Keyboard shortcuts - stable effect that doesn't re-register on every state change
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.metaKey || e.ctrlKey) return;

      const { showAddTask, showTimer, showCheckin, showCrisis, showFocusMode, showUltraFocus } = modalStatesRef.current;
      const { currentStep, activeTask } = taskRef.current;
      const { handleStepDone, handleStepSkip } = handlersRef.current;

      const modalOpen = showAddTask || showTimer || showCheckin || showCrisis || showFocusMode || showUltraFocus;

      if (!modalOpen) {
        if (e.key === "n" || e.key === "N") { e.preventDefault(); setShowAddTask(true); }
        if ((e.key === "f" || e.key === "F") && currentStep) { e.preventDefault(); setShowFocusMode(true); }
        if ((e.key === "d" || e.key === "D") && activeTask && currentStep) {
          e.preventDefault();
          handleStepDone(activeTask.id, currentStep.id, currentStep.estimatedMinutes, undefined);
        }
        if ((e.key === "s" || e.key === "S") && currentStep) {
          e.preventDefault();
          handleStepSkip(currentStep.id);
        }
        if (e.key === "t" || e.key === "T") { e.preventDefault(); setShowTimer(true); }
        if (e.key === "c" || e.key === "C") { e.preventDefault(); setShowCheckin(true); }
      }

      if (e.key === "?") { e.preventDefault(); setShowShortcuts((v) => !v); }
      if (e.key === "Escape") { setShowShortcuts(false); setAllTasksDone(false); setShowCommandPalette(false); }
    }

    function onKeyGlobal(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setShowCommandPalette((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("keydown", onKeyGlobal);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keydown", onKeyGlobal);
    };
  }, []); // Empty deps - uses refs for dynamic values

  if (status === "loading" || taskState.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <Header
        session={session}
        stats={statsState}
        timer={timerState}
        showTimer={showTimer}
        currentStepExists={!!currentStep}
        onAddTask={() => setShowAddTask(true)}
        onFocusMode={() => setShowFocusMode(true)}
        onToggleTimer={handleTimerToggle}
        onCheckin={() => setShowCheckin(true)}
        onDailyPlan={() => setShowDailyPlan(true)}
        onBodyDouble={() => setShowBodyDouble(true)}
        onBuddyNudge={() => setShowBuddyNudge(true)}
        onAIChat={() => setShowAIChat(true)}
        onReview={handleReview}
        onShortcuts={() => setShowShortcuts(true)}
        onFeedback={() => setShowFeedback(true)}
        onShutdown={() => setShowShutdown(true)}
        onBrainMode={() => setShowBrainMode(true)}
        onFreeze={async () => { await statsActions.activateFreeze(); await statsActions.fetchStats(); }}
        timerActions={{
          setPreset: timerActions.setPreset,
          toggle: timerActions.toggle,
          pause: timerActions.pause,
          close: () => { timerActions.close(); setShowTimer(false); },
        }}
      />

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* ── Error Toast ── */}
        {taskState.error && (
          <div className="mb-4 nb-card p-4 bg-red-100 border-red-500 flex items-center justify-between">
            <span className="font-bold text-red-700">{taskState.error}</span>
            <button onClick={taskActions.clearError} className="text-red-700 font-black text-lg">×</button>
          </div>
        )}

        {/* ── CORE: guilt banner + active task first ── */}
        <GuiltFreeBanner daysSince={statsState.daysSinceLastActive} />

        <SmartSuggestions
          tasksCount={taskState.tasks.filter((t: Task) => t.status !== "DONE" && t.status !== "SKIPPED").length}
          streakDays={statsState.streakDays}
          stepsToday={statsState.stepsCompletedToday}
          onAddTask={() => setShowAddTask(true)}
          onDailyPlan={() => setShowDailyPlan(true)}
          onFocusMode={() => setShowFocusMode(true)}
          onCheckin={() => setShowCheckin(true)}
        />

        {activeTask ? (
          <div
            id={`task-${activeTask.id}`}
            style={highlightedTaskId === activeTask.id ? {
              outline: "3px solid #FFE500",
              outlineOffset: "4px",
              borderRadius: "16px",
              transition: "outline 0.3s ease",
            } : {}}
          >
            <ActiveTaskCard
              task={activeTask}
              currentStep={currentStep}
              completedSteps={completedSteps}
              totalSteps={totalSteps}
              xpPop={xpPop}
              timeCompare={timeCompare}
              onStepDone={handleStepDone}
              onStepSkip={handleStepSkip}
              onSubstep={taskActions.substepStep}
              onEditTask={taskActions.updateTask}
            />
          </div>
        ) : (
          <div className="nb-card p-8 text-center" style={{ backgroundColor: "#fff" }}>
            <div className="text-5xl mb-4">🎯</div>
            <h3 className="text-xl font-black mb-2">Brak aktywnych zadań</h3>
            <p className="font-medium mb-6" style={{ color: "#555" }}>Dodaj nowe zadanie, aby zacząć.</p>
            <button
              onClick={() => setShowAddTask(true)}
              className="nb-btn nb-btn-primary"
              style={{ padding: "14px 28px" }}
            >
              + Nowe zadanie
            </button>
          </div>
        )}

        {/* ── PROGRESS ── */}
        <LevelBar stats={statsState} />

        {/* ── ACHIEVEMENT PROGRESS ── */}
        <AchievementProgressWidget
          stats={{
            totalXP: statsState.totalXP,
            level: statsState.level,
            streakDays: statsState.streakDays,
          }}
        />

        {/* ── QUEUE ── */}
        <TaskQueue />

        {/* ── DAILY WIDGETS ── */}
        <DailyChallenge />
        <EnergyTracker />
        <DistractionTracker />
        <ADHDTip />

        {planInfo?.isFree && (
          <div className="mb-4">
            <KofiBanner />
          </div>
        )}
      </main>

      <AddTaskModal
        open={showAddTask}
        onClose={() => setShowAddTask(false)}
        onSubmit={handleCreateTask}
        onDecompose={handleDecompose}
        limitError={taskState.limitError}
        loading={taskState.loading}
      />

      {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}

      <ToastManager
        achievementToast={achievementToast}
        allTasksDone={allTasksDone}
        onAllTasksDoneClose={() => setAllTasksDone(false)}
      />

      <ModalOrchestrator
        session={session}
        tasks={taskState.tasks}
        activeTask={activeTask ?? null}
        currentStep={currentStep ?? null}
        completedSteps={completedSteps}
        totalSteps={totalSteps}
        levelUpData={levelUpData}
        show={{
          focusMode: showFocusMode,
          ultraFocus: showUltraFocus,
          checkin: showCheckin,
          crisis: showCrisis,
          shutdown: showShutdown,
          dailyPlan: showDailyPlan,
          bodyDouble: showBodyDouble,
          aiChat: showAIChat,
          onboarding: showOnboarding,
          feedback: showFeedback,
          buddyNudge: showBuddyNudge,
          brainMode: showBrainMode,
          commandPalette: showCommandPalette,
        }}
        checkinDismissedRef={checkinDismissedRef}
        onboardingDismissedRef={onboardingDismissedRef}
        handlers={{
          onStepDone: handleStepDone,
          onStepSkip: handleStepSkip,
          onCreateTask: handleCreateTask,
          onFetchTasks: taskActions.fetchTasks,
          onFetchStats: statsActions.fetchStats,
        }}
        setters={{
          setShowFocusMode,
          setShowUltraFocus,
          setShowCheckin,
          setShowCrisis,
          setShowShutdown,
          setShowDailyPlan,
          setShowBodyDouble,
          setShowAIChat,
          setShowOnboarding,
          setShowFeedback,
          setShowBuddyNudge,
          setShowBrainMode,
          setShowCommandPalette,
          setLevelUpData,
          setHighlightedTaskId,
          setShowAddTask,
        }}
      />
    </div>
  );
}
