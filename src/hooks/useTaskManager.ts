"use client";

import { useState, useCallback, useMemo } from "react";
import { api, APIError, type TasksResponse } from "@/lib/api/client";
import type { Task, Priority } from "@/types/entities";

interface TaskManagerState {
  tasks: Task[];
  loading: boolean;
  limitError: string | null;
  error: string | null;
}

interface DecomposeResult {
  steps: { title: string; estimatedMinutes: number }[];
  tag: string | null;
}

interface TaskManagerActions {
  fetchTasks: () => Promise<void>;
  decomposeTask: (title: string, mood: "great" | "ok" | "bad", dueDate?: string) => Promise<DecomposeResult | null>;
  createTask: (data: CreateTaskData) => Promise<boolean>;
  updateTask: (taskId: string, data: { title?: string; priority?: string; dueDate?: string | null }) => Promise<void>;
  completeStep: (taskId: string, stepId: string, stepSeconds: number, note?: string) => Promise<CompleteStepResult | null>;
  skipStep: (stepId: string) => Promise<void>;
  reorderSteps: (taskId: string, orderedIds: string[]) => Promise<void>;
  substepStep: (stepId: string) => Promise<void>;
  clearLimitError: () => void;
  clearError: () => void;
}

interface CreateTaskData {
  title: string;
  steps?: { title: string; estimatedMinutes?: number }[];
  priority?: Priority;
  dueDate?: string;
  tag?: string;
  recurringRule?: string;
  projectId?: string;
  queue?: boolean;
}

interface CompleteStepResult {
  xpGained: number;
  bonuses: string[];
  levelUp?: boolean;
  newLevel?: number;
  isTaskComplete: boolean;
}

export function useTaskManager(): [TaskManagerState, TaskManagerActions] {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [limitError, setLimitError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clearLimitError = useCallback(() => setLimitError(null), []);
  const clearError = useCallback(() => setError(null), []);

  const fetchTasks = useCallback(async () => {
    try {
      const data = await api.tasks.getAll();
      // API returns { tasks: [...], hasMore, nextCursor }, extract tasks array
      const tasksArray = data?.tasks;
      if (Array.isArray(tasksArray)) {
        setTasks(tasksArray as Task[]);
      } else {
        setTasks([]);
        console.error("API returned invalid data structure for tasks:", data);
      }
    } catch (err) {
      if (err instanceof APIError) {
        setError(err.message);
        setTimeout(() => setError(null), 5000);
      }
      // Reset tasks to empty array on error
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const decomposeTask = useCallback(async (
    title: string,
    mood: "great" | "ok" | "bad",
    dueDate?: string
  ): Promise<DecomposeResult | null> => {
    try {
      const data = await api.ai.decompose({ title, mood, dueDate });
      return {
        steps: data.steps ?? [],
        tag: data.tag ?? null,
      };
    } catch (error) {
      if (error instanceof APIError && error.code === "AI_LIMIT") {
        setLimitError(error.message);
      }
      return null;
    }
  }, []);

  const createTask = useCallback(async (taskData: CreateTaskData): Promise<boolean> => {
    clearLimitError();

    try {
      await api.tasks.create({
        title: taskData.title,
        steps: taskData.steps,
        priority: taskData.priority,
        dueDate: taskData.dueDate,
        tag: taskData.tag,
        recurringRule: taskData.recurringRule,
        projectId: taskData.projectId,
        queue: taskData.queue,
      });
      await fetchTasks();
      return true;
    } catch (error) {
      if (error instanceof APIError && error.code === "FREE_LIMIT") {
        setLimitError(error.message);
      }
      return false;
    }
  }, [fetchTasks, clearLimitError]);

  const completeStep = useCallback(async (
    taskId: string,
    stepId: string,
    stepSeconds: number,
    note?: string
  ): Promise<CompleteStepResult | null> => {
    try {
      // Single API call - server handles completion logic and returns all data
      const result = await api.tasks.update(stepId, { status: "DONE", ...(note ? { notes: note } : {}) });

      // Optimistic UI update - merge server response with local state
      setTasks((prev) => prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            subtasks: t.subtasks.map((s: Task['subtasks'][number]) =>
              s.id === stepId ? { ...s, status: "DONE" as const } : s
            ),
            status: result.isTaskComplete ? "DONE" as const : t.status,
          };
        }
        return t;
      }));

      return {
        xpGained: result.xpGained ?? 10,
        bonuses: result.bonuses ?? [],
        levelUp: result.levelUp,
        newLevel: result.newLevel,
        isTaskComplete: result.isTaskComplete ?? false,
      };
    } catch (error) {
      console.error("Failed to complete step:", error);
      // Revert optimistic update on error
      await fetchTasks();
      return null;
    }
  }, [fetchTasks]);

  const skipStep = useCallback(async (stepId: string) => {
    setTasks((prev) => prev.map((t) => ({
      ...t,
      subtasks: t.subtasks.map((s: Task['subtasks'][number]) =>
        s.id === stepId ? { ...s, status: "SKIPPED" as const } : s
      ),
    })));
    try {
      await api.tasks.update(stepId, { status: "SKIPPED" });
    } catch (err) {
      setError(err instanceof APIError ? err.message : "Błąd podczas pomijania kroku");
      setTimeout(() => setError(null), 5000);
      await fetchTasks();
    }
  }, [fetchTasks]);

  const reorderSteps = useCallback(async (taskId: string, orderedIds: string[]) => {
    try {
      await api.tasks.reorder(orderedIds);
      await fetchTasks();
    } catch (err) {
      setError(err instanceof APIError ? err.message : "Błąd podczas zmiany kolejności");
      setTimeout(() => setError(null), 5000);
    }
  }, [fetchTasks]);

  const substepStep = useCallback(async (stepId: string) => {
    try {
      await api.tasks.substep(stepId);
      await fetchTasks();
    } catch (err) {
      setError(err instanceof APIError ? err.message : "Błąd podczas dzielenia kroku");
      setTimeout(() => setError(null), 5000);
    }
  }, [fetchTasks]);

  const state: TaskManagerState = useMemo(() => ({
    tasks,
    loading,
    limitError,
    error,
  }), [tasks, loading, limitError, error]);

  const updateTask = useCallback(async (
    taskId: string,
    data: { title?: string; priority?: string; dueDate?: string | null }
  ): Promise<void> => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) return;
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, ...updated } : t));
    } catch {
      // silently fail — user stays in edit mode
    }
  }, []);

  const actions: TaskManagerActions = useMemo(() => ({
    fetchTasks,
    decomposeTask,
    createTask,
    updateTask,
    completeStep,
    skipStep,
    reorderSteps,
    substepStep,
    clearLimitError,
    clearError,
  }), [fetchTasks, decomposeTask, createTask, updateTask, completeStep, skipStep, reorderSteps, substepStep, clearLimitError, clearError]);

  return [state, actions];
}
