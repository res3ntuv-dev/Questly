"use client";

import dynamic from "next/dynamic";
import { Session } from "next-auth";
import type { Task } from "@/types/entities";

const FocusMode = dynamic(() => import("@/components/FocusMode").then(m => ({ default: m.FocusMode })), { ssr: false });
const UltraFocus = dynamic(() => import("@/components/UltraFocus").then(m => ({ default: m.UltraFocus })), { ssr: false });
const AIDailyPlan = dynamic(() => import("@/components/AIDailyPlan").then(m => ({ default: m.AIDailyPlan })), { ssr: false });
const BodyDoubling = dynamic(() => import("@/components/BodyDoubling").then(m => ({ default: m.BodyDoubling })), { ssr: false });
const AIChat = dynamic(() => import("@/components/AIChat").then(m => ({ default: m.AIChat })), { ssr: false });
const DailyCheckin = dynamic(() => import("@/components/DailyCheckin").then(m => ({ default: m.DailyCheckin })), { ssr: false });
const CrisisMode = dynamic(() => import("@/components/CrisisMode").then(m => ({ default: m.CrisisMode })), { ssr: false });
const ShutdownRitual = dynamic(() => import("@/components/ShutdownRitual").then(m => ({ default: m.ShutdownRitual })), { ssr: false });
const OnboardingWizard = dynamic(() => import("@/components/OnboardingWizard").then(m => ({ default: m.OnboardingWizard })), { ssr: false });
const FeedbackModal = dynamic(() => import("@/components/FeedbackModal").then(m => ({ default: m.FeedbackModal })), { ssr: false });
const BuddyNudge = dynamic(() => import("@/components/BuddyNudge").then(m => ({ default: m.BuddyNudge })), { ssr: false });
const LevelUpModal = dynamic(() => import("@/components/LevelUpModal").then(m => ({ default: m.LevelUpModal })), { ssr: false });
const BrainMode = dynamic(() => import("@/components/BrainMode").then(m => ({ default: m.BrainMode })), { ssr: false });
const CommandPalette = dynamic(() => import("@/components/CommandPalette").then(m => ({ default: m.CommandPalette })), { ssr: false });

interface Step {
  id: string;
  title: string;
  estimatedMinutes?: number | null;
  status: string;
}

interface ModalOrchestratorProps {
  session: Session | null;
  tasks: Task[];
  activeTask: Task | null;
  currentStep: Step | null;
  completedSteps: number;
  totalSteps: number;
  levelUpData: number | null;
  show: {
    focusMode: boolean;
    ultraFocus: boolean;
    checkin: boolean;
    crisis: boolean;
    shutdown: boolean;
    dailyPlan: boolean;
    bodyDouble: boolean;
    aiChat: boolean;
    onboarding: boolean;
    feedback: boolean;
    buddyNudge: boolean;
    brainMode: boolean;
    commandPalette: boolean;
  };
  checkinDismissedRef: React.MutableRefObject<boolean>;
  onboardingDismissedRef: React.MutableRefObject<boolean>;
  handlers: {
    onStepDone: (taskId: string, stepId: string, estimatedMinutes?: number | null, actualSeconds?: number, note?: string) => Promise<void>;
    onStepSkip: (stepId: string) => Promise<void>;
    onCreateTask: (data: { title: string; mood: "great" | "ok" | "bad"; steps?: { title: string; estimatedMinutes: number }[] }) => Promise<void>;
    onFetchTasks: () => Promise<void>;
    onFetchStats: () => Promise<void>;
  };
  setters: {
    setShowFocusMode: (v: boolean) => void;
    setShowUltraFocus: (v: boolean) => void;
    setShowCheckin: (v: boolean) => void;
    setShowCrisis: (v: boolean) => void;
    setShowShutdown: (v: boolean) => void;
    setShowDailyPlan: (v: boolean) => void;
    setShowBodyDouble: (v: boolean) => void;
    setShowAIChat: (v: boolean) => void;
    setShowOnboarding: (v: boolean) => void;
    setShowFeedback: (v: boolean) => void;
    setShowBuddyNudge: (v: boolean) => void;
    setShowBrainMode: (v: boolean) => void;
    setShowCommandPalette: (v: boolean) => void;
    setLevelUpData: (v: number | null) => void;
    setHighlightedTaskId: (v: string | null) => void;
    setShowAddTask: (v: boolean) => void;
  };
}

export function ModalOrchestrator({
  session,
  tasks,
  activeTask,
  currentStep,
  completedSteps,
  totalSteps,
  levelUpData,
  show,
  checkinDismissedRef,
  onboardingDismissedRef,
  handlers,
  setters,
}: ModalOrchestratorProps) {
  return (
    <>
      {show.buddyNudge && <BuddyNudge />}

      {show.focusMode && currentStep && activeTask && (
        <FocusMode
          stepTitle={currentStep.title}
          stepEstimatedMinutes={currentStep.estimatedMinutes ?? null}
          taskTitle={activeTask.title}
          completedSteps={completedSteps}
          totalSteps={totalSteps}
          onDone={(actualSeconds, note) => handlers.onStepDone(activeTask.id, currentStep.id, currentStep.estimatedMinutes, actualSeconds, note)}
          onSkip={() => handlers.onStepSkip(currentStep.id)}
          onClose={() => setters.setShowFocusMode(false)}
        />
      )}

      {show.ultraFocus && currentStep && activeTask && (
        <UltraFocus
          stepTitle={currentStep.title}
          taskTitle={activeTask.title}
          completedSteps={completedSteps}
          totalSteps={totalSteps}
          onDone={(actualSeconds) => handlers.onStepDone(activeTask.id, currentStep.id, currentStep.estimatedMinutes, actualSeconds)}
          onClose={() => setters.setShowUltraFocus(false)}
        />
      )}

      {show.checkin && (
        <DailyCheckin
          onClose={() => {
            checkinDismissedRef.current = true;
            setters.setShowCheckin(false);
          }}
          onComplete={() => {
            checkinDismissedRef.current = true;
            setters.setShowCheckin(false);
            handlers.onFetchStats();
          }}
        />
      )}

      {show.crisis && (
        <CrisisMode
          onClose={() => setters.setShowCrisis(false)}
          onPlanCreated={(title, steps) => {
            handlers.onCreateTask({ title, mood: "ok", steps });
            setters.setShowCrisis(false);
          }}
        />
      )}

      {show.shutdown && (
        <ShutdownRitual onClose={() => setters.setShowShutdown(false)} />
      )}

      {show.dailyPlan && (
        <AIDailyPlan
          onClose={() => setters.setShowDailyPlan(false)}
          onSelectTask={async (taskId) => {
            await handlers.onFetchTasks();
            setters.setShowDailyPlan(false);
            setters.setHighlightedTaskId(taskId);
            setTimeout(() => {
              document.getElementById(`task-${taskId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 300);
            setTimeout(() => setters.setHighlightedTaskId(null), 2500);
          }}
        />
      )}

      {show.bodyDouble && <BodyDoubling onClose={() => setters.setShowBodyDouble(false)} />}
      {show.aiChat && <AIChat onClose={() => setters.setShowAIChat(false)} />}

      {show.onboarding && (
        <OnboardingWizard
          userName={session?.user?.name?.split(" ")[0] || "Przyjacielu"}
          onComplete={() => {
            onboardingDismissedRef.current = true;
            setters.setShowOnboarding(false);
          }}
        />
      )}

      {levelUpData && (
        <LevelUpModal level={levelUpData} onClose={() => setters.setLevelUpData(null)} />
      )}

      <FeedbackModal
        open={show.feedback}
        onClose={() => setters.setShowFeedback(false)}
      />

      {show.brainMode && (
        <BrainMode
          tasks={tasks}
          onStepDone={async (taskId, stepId, actualSeconds) => {
            await handlers.onStepDone(taskId, stepId, undefined, actualSeconds);
          }}
          onStepSkip={async (stepId) => { await handlers.onStepSkip(stepId); }}
          onClose={() => setters.setShowBrainMode(false)}
        />
      )}

      {show.commandPalette && (
        <CommandPalette
          open={show.commandPalette}
          onClose={() => setters.setShowCommandPalette(false)}
          onAddTask={() => setters.setShowAddTask(true)}
          onFocusMode={() => setters.setShowFocusMode(true)}
          onDailyPlan={() => setters.setShowDailyPlan(true)}
          onAIChat={() => setters.setShowAIChat(true)}
          onCheckin={() => setters.setShowCheckin(true)}
          onShutdown={() => setters.setShowShutdown(true)}
          onCrisis={() => setters.setShowCrisis(true)}
          onBrainMode={() => setters.setShowBrainMode(true)}
        />
      )}
    </>
  );
}
