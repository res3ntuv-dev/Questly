"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import confetti from "canvas-confetti";

// Hooks
import { useLanguage } from "@/lib/language-context";
import { useTimer } from "@/hooks/useTimer";
import { useTaskManager } from "@/hooks/useTaskManager";
import { useUserStats } from "@/hooks/useUserStats";
import { useUserPlan } from "@/hooks/useUserPlan";

// Eager-loaded core components (always needed)
import { GuiltFreeBanner } from "@/components/GuiltFreeBanner";
import { KofiBanner } from "@/components/KofiBanner";
import { ADHDTip } from "@/components/ADHDTip";
import { DailyChallenge } from "@/components/DailyChallenge";
import { EnergyTracker } from "@/components/EnergyTracker";
import { DistractionTracker } from "@/components/DistractionTracker";
import { TaskQueue } from "@/components/TaskQueue";
import { Header, LevelBar, ActiveTaskCard, AddTaskModal } from "@/components/task-dashboard";

// Lazy-loaded modals (loaded on demand)
const LevelUpModal = dynamic(() => import("@/components/LevelUpModal").then(m => ({ default: m.LevelUpModal })), { ssr: false });
const FocusMode = dynamic(() => import("@/components/FocusMode").then(m => ({ default: m.FocusMode })), { ssr: false });
const AIDailyPlan = dynamic(() => import("@/components/AIDailyPlan").then(m => ({ default: m.AIDailyPlan })), { ssr: false });
const BodyDoubling = dynamic(() => import("@/components/BodyDoubling").then(m => ({ default: m.BodyDoubling })), { ssr: false });
const AIChat = dynamic(() => import("@/components/AIChat").then(m => ({ default: m.AIChat })), { ssr: false });
const DailyCheckin = dynamic(() => import("@/components/DailyCheckin").then(m => ({ default: m.DailyCheckin })), { ssr: false });
const CrisisMode = dynamic(() => import("@/components/CrisisMode").then(m => ({ default: m.CrisisMode })), { ssr: false });
const ShutdownRitual = dynamic(() => import("@/components/ShutdownRitual").then(m => ({ default: m.ShutdownRitual })), { ssr: false });
const UltraFocus = dynamic(() => import("@/components/UltraFocus").then(m => ({ default: m.UltraFocus })), { ssr: false });
const OnboardingWizard = dynamic(() => import("@/components/OnboardingWizard").then(m => ({ default: m.OnboardingWizard })), { ssr: false });
const FeedbackModal = dynamic(() => import("@/components/FeedbackModal").then(m => ({ default: m.FeedbackModal })), { ssr: false });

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
  const { t } = useLanguage();
  const activeTask = taskState.tasks.find((t: Task) => t.status !== "DONE" && t.status !== "SKIPPED");
  const currentStep = activeTask?.subtasks.find((s: Step) => s.status === "PENDING");
  const completedSteps = activeTask?.subtasks.filter((s: Step) => s.status === "DONE").length ?? 0;
  const totalSteps = activeTask?.subtasks.length ?? 0;

  // Read sessionStorage on client side only
  useEffect(() => {
    onboardingDismissedRef.current = sessionStorage.getItem('onboarding_dismissed') === '1';
    checkinDismissedRef.current = sessionStorage.getItem('checkin_dismissed') === '1';
  }, []);

  // Initialize data on auth
  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status === "authenticated") {
      taskActions.fetchTasks();
      statsActions.fetchStats();
      statsActions.fetchFreezeStatus();

      if (!hasCheckedOnboardingRef.current && !onboardingDismissedRef.current) {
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
  }, [status, router, taskActions, statsActions]);

  // Handlers - memoized to prevent child component re-renders
  const handleStepDone = useCallback(async (taskId: string, stepId: string, estimatedMinutes?: number | null, actualSeconds?: number) => {
    const result = await taskActions.completeStep(taskId, stepId, actualSeconds ?? 0);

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
  }) => {
    const success = await taskActions.createTask(data);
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
      if (e.key === "Escape") { setShowShortcuts(false); setAllTasksDone(false); }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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
        onUltraFocus={() => setShowUltraFocus(true)}
        onToggleTimer={handleTimerToggle}
        onCheckin={() => setShowCheckin(true)}
        onDailyPlan={() => setShowDailyPlan(true)}
        onBodyDouble={() => setShowBodyDouble(true)}
        onAIChat={() => setShowAIChat(true)}
        onReview={handleReview}
        onShortcuts={() => setShowShortcuts(true)}
        onFeedback={() => setShowFeedback(true)}
        onShutdown={() => setShowShutdown(true)}
        onFreeze={async () => { await statsActions.activateFreeze(); await statsActions.fetchStats(); }}
        timerActions={{
          setPreset: timerActions.setPreset,
          toggle: timerActions.toggle,
          pause: timerActions.pause,
          close: () => { timerActions.close(); setShowTimer(false); },
        }}
      />

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* ── CORE: guilt banner + active task first ── */}
        <GuiltFreeBanner daysSince={statsState.daysSinceLastActive} />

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

      {showFocusMode && currentStep && activeTask && (
        <FocusMode
          stepTitle={currentStep.title}
          stepEstimatedMinutes={currentStep.estimatedMinutes}
          taskTitle={activeTask.title}
          completedSteps={completedSteps}
          totalSteps={totalSteps}
          onDone={(actualSeconds, _note) => handleStepDone(activeTask.id, currentStep.id, currentStep.estimatedMinutes, actualSeconds)}
          onSkip={() => handleStepSkip(currentStep.id)}
          onClose={() => setShowFocusMode(false)}
        />
      )}

      {showUltraFocus && currentStep && activeTask && (
        <UltraFocus
          stepTitle={currentStep.title}
          taskTitle={activeTask.title}
          completedSteps={completedSteps}
          totalSteps={totalSteps}
          onDone={(actualSeconds) => handleStepDone(activeTask.id, currentStep.id, currentStep.estimatedMinutes, actualSeconds)}
          onClose={() => setShowUltraFocus(false)}
        />
      )}

      {showCheckin && (
        <DailyCheckin
          onClose={() => {
            checkinDismissedRef.current = true;
            sessionStorage.setItem('checkin_dismissed', '1');
            setShowCheckin(false);
          }}
          onComplete={() => {
            checkinDismissedRef.current = true;
            sessionStorage.setItem('checkin_dismissed', '1');
            setShowCheckin(false);
            statsActions.fetchStats();
          }}
        />
      )}

      {showCrisis && (
        <CrisisMode
          onClose={() => setShowCrisis(false)}
          onPlanCreated={(title, steps) => {
            handleCreateTask({ title, mood: "ok", steps });
            setShowCrisis(false);
          }}
        />
      )}

      {showShutdown && (
        <ShutdownRitual onClose={() => setShowShutdown(false)} />
      )}

      {showDailyPlan && (
        <AIDailyPlan
          onClose={() => setShowDailyPlan(false)}
          onSelectTask={async (taskId) => {
            await taskActions.fetchTasks();
            setShowDailyPlan(false);
            setHighlightedTaskId(taskId);
            setTimeout(() => {
              document.getElementById(`task-${taskId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 300);
            setTimeout(() => setHighlightedTaskId(null), 2500);
          }}
        />
      )}
      {showBodyDouble && <BodyDoubling onClose={() => setShowBodyDouble(false)} />}
      {showAIChat && <AIChat onClose={() => setShowAIChat(false)} />}

      {showOnboarding && (
        <OnboardingWizard
          userName={session?.user?.name?.split(" ")[0] || "Przyjacielu"}
          onComplete={() => {
            onboardingDismissedRef.current = true;
            sessionStorage.setItem('onboarding_dismissed', '1');
            setShowOnboarding(false);
          }}
        />
      )}

      {levelUpData && (
        <LevelUpModal level={levelUpData} onClose={() => setLevelUpData(null)} />
      )}

      {showShortcuts && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setShowShortcuts(false)}
        >
          <div className="nb-card p-6 w-full max-w-sm" style={{ backgroundColor: "#fff" }} onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-black mb-4">Skróty klawiszowe</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">N</kbd> <span>Nowe zadanie</span></div>
              <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">F</kbd> <span>Focus Mode</span></div>
              <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">D</kbd> <span>Zrobione</span></div>
              <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">S</kbd> <span>Pomiń krok</span></div>
              <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">T</kbd> <span>Timer</span></div>
              <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">C</kbd> <span>Check-in</span></div>
              <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">?</kbd> <span>Ta pomoc</span></div>
            </div>
            <button onClick={() => setShowShortcuts(false)} className="nb-btn nb-btn-primary w-full mt-4">Zamknij</button>
          </div>
        </div>
      )}

      {achievementToast && (
        <div className="fixed bottom-6 right-6 z-50 nb-card p-4" style={{ backgroundColor: "#FFE500", border: "3px solid #000" }}>
          <div className="flex items-center gap-3">
            <span className="text-2xl">{achievementToast.emoji}</span>
            <div>
              <p className="font-black text-sm">Osiągnięcie odblokowane!</p>
              <p className="font-bold">{achievementToast.title}</p>
            </div>
          </div>
        </div>
      )}

      {allTasksDone && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
          onClick={() => setAllTasksDone(false)}
        >
          <div className="nb-card p-8 text-center max-w-md" style={{ backgroundColor: "#B8FF57" }} onClick={(e) => e.stopPropagation()}>
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-black mb-2">{t("app.allDone.title") as string}</h2>
            <p className="font-medium mb-6">{t("app.allDone.subtitle") as string}</p>
            <button onClick={() => setAllTasksDone(false)} className="nb-btn nb-btn-primary">{t("app.allDone.button") as string}</button>
          </div>
        </div>
      )}

      <FeedbackModal
        open={showFeedback}
        onClose={() => setShowFeedback(false)}
      />
    </div>
  );
}
