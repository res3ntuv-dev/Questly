"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Plus, Loader2, CheckCircle2, SkipForward, Zap,
  LogOut, Sparkles, ChevronRight, Trophy, Flame,
  AlertCircle, X
} from "lucide-react";

type Step = {
  id: string;
  title: string;
  estimatedMinutes: number | null;
  status: string;
  order: number;
};

type Task = {
  id: string;
  title: string;
  status: string;
  priority: string;
  subtasks: Step[];
};

type UserStats = {
  totalXP: number;
  level: number;
  streakDays: number;
};

function getLevelTitle(level: number) {
  const titles = ["Nowicjusz", "Uczeń", "Praktykant", "Wojownik", "Bohater", "Mistrz", "Legenda"];
  return titles[Math.min(level - 1, titles.length - 1)];
}

function getXPForNextLevel(level: number) {
  return level * 100;
}

export default function AppPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<UserStats>({ totalXP: 0, level: 1, streakDays: 0 });
  const [loading, setLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [decomposing, setDecomposing] = useState(false);
  const [pendingSteps, setPendingSteps] = useState<{ title: string; estimatedMinutes: number }[]>([]);
  const [mood, setMood] = useState<"great" | "ok" | "bad">("ok");
  const [xpPop, setXpPop] = useState<number | null>(null);
  const [doneAnim, setDoneAnim] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchTasks = useCallback(async () => {
    const res = await fetch("/api/tasks");
    if (res.ok) {
      const data = await res.json();
      setTasks(data);
    }
    setLoading(false);
  }, []);

  const fetchStats = useCallback(async () => {
    const res = await fetch("/api/user/stats");
    if (res.ok) {
      const data = await res.json();
      setStats(data);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      fetchTasks();
      fetchStats();
    }
  }, [status, fetchTasks, fetchStats]);

  const activeTask = tasks.find((t) => t.status !== "DONE" && t.status !== "SKIPPED");
  const currentStep = activeTask?.subtasks.find((s) => s.status === "PENDING");
  const completedSteps = activeTask?.subtasks.filter((s) => s.status === "DONE").length ?? 0;
  const totalSteps = activeTask?.subtasks.length ?? 0;
  const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

  async function handleDecompose() {
    if (!newTaskTitle.trim()) return;
    setDecomposing(true);
    setPendingSteps([]);

    const res = await fetch("/api/decompose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTaskTitle, mood }),
    });

    const data = await res.json();
    setDecomposing(false);

    if (data.steps) {
      setPendingSteps(data.steps);
    }
  }

  async function handleAddTask() {
    if (!newTaskTitle.trim()) return;

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTaskTitle, steps: pendingSteps }),
    });

    if (res.ok) {
      setNewTaskTitle("");
      setPendingSteps([]);
      setShowAddTask(false);
      fetchTasks();
    }
  }

  async function handleStepDone(taskId: string, stepId: string, xp: number = 10) {
    await fetch(`/api/tasks/${stepId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "DONE" }),
    });

    setXpPop(xp);
    setDoneAnim(true);
    setTimeout(() => { setXpPop(null); setDoneAnim(false); }, 1500);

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
    }

    fetchTasks();
    fetchStats();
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
  const xpProgress = Math.min((stats.totalXP % xpForNext) / xpForNext * 100, 100);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      {/* HEADER */}
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-lg"
              style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}
            >
              Q
            </div>
            <span className="font-black text-lg">Questly</span>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 nb-badge" style={{ backgroundColor: "#FFE500" }}>
              <Zap size={14} strokeWidth={2.5} />
              <span>{stats.totalXP} XP</span>
            </div>
            <div className="flex items-center gap-1 nb-badge" style={{ backgroundColor: "#FF6B6B" }}>
              <Flame size={14} strokeWidth={2.5} />
              <span>{stats.streakDays}d</span>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="nb-btn nb-btn-ghost"
              style={{ padding: "6px 10px" }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Level bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Trophy size={18} strokeWidth={2.5} />
              <span className="font-black">Poziom {stats.level} — {getLevelTitle(stats.level)}</span>
            </div>
            <span className="text-sm font-bold" style={{ color: "#555" }}>
              {stats.totalXP % xpForNext}/{xpForNext} XP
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

            {/* Task header */}
            <div className="nb-card p-5 mb-4" style={{ backgroundColor: "#fff" }}>
              <div className="flex items-start justify-between mb-3">
                <span className="nb-badge" style={{ backgroundColor: "#00D4FF" }}>
                  {completedSteps}/{totalSteps} kroków
                </span>
                <span className="text-sm font-bold" style={{ color: "#555" }}>{activeTask.title}</span>
              </div>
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
                {currentStep.estimatedMinutes && (
                  <p className="font-medium mb-6" style={{ color: "#555" }}>
                    ⏱ ok. {currentStep.estimatedMinutes} minut
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleStepDone(activeTask.id, currentStep.id)}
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

            {/* Other steps preview */}
            {totalSteps > 1 && (
              <div className="mt-4 nb-card p-4" style={{ backgroundColor: "#f9f8e8" }}>
                <p className="text-xs font-bold mb-3" style={{ color: "#555" }}>NASTĘPNE KROKI</p>
                {activeTask.subtasks
                  .filter((s) => s.status === "PENDING" && s.id !== currentStep?.id)
                  .slice(0, 3)
                  .map((s) => (
                    <div key={s.id} className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#ccc", border: "1.5px solid #000", flexShrink: 0 }} />
                      <span className="text-sm font-medium">{s.title}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ) : (
          /* No active task */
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
        )}

        {/* ADD TASK FAB */}
        {!showAddTask && activeTask && (
          <button
            onClick={() => setShowAddTask(true)}
            className="nb-btn nb-btn-dark mt-6 w-full justify-center"
          >
            <Plus size={20} /> Nowe zadanie
          </button>
        )}
      </main>

      {/* ADD TASK MODAL */}
      {showAddTask && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="nb-card p-6 w-full max-w-lg" style={{ backgroundColor: "#fff" }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-black">Nowe zadanie</h3>
              <button onClick={() => { setShowAddTask(false); setPendingSteps([]); setNewTaskTitle(""); }} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }}>
                <X size={20} />
              </button>
            </div>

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

            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !pendingSteps.length && handleDecompose()}
              placeholder="np. Napisz raport z biologii"
              className="nb-input mb-4"
              autoFocus
            />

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

      <style>{`
        @keyframes fadeUp {
          0% { opacity: 1; transform: translateX(-50%) translateY(0); }
          100% { opacity: 0; transform: translateX(-50%) translateY(-40px); }
        }
      `}</style>
    </div>
  );
}
