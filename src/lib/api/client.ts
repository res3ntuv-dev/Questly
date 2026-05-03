/**
 * Centralized API Client for Questly
 * Replaces hardcoded fetch URLs across the application
 */

import { logger } from "@/lib/logger";

const API_BASE = "/api";

// Request configuration
interface RequestConfig {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
}

// API Error class
export class APIError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public data?: unknown
  ) {
    super(message);
    this.name = "APIError";
  }
}

/**
 * Base API request function with error handling
 */
async function apiRequest<T>(
  endpoint: string,
  config: RequestConfig = {}
): Promise<T> {
  const { method = "GET", body, headers = {} } = config;

  const url = `${API_BASE}${endpoint}`;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers,
  };

  const requestConfig: RequestInit = {
    method,
    headers: requestHeaders,
    credentials: "same-origin",
  };

  if (body && method !== "GET") {
    requestConfig.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, requestConfig);

    // Handle non-OK responses
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      
      // Special handling for known error types
      if (errorData?.error === "free_limit") {
        throw new APIError(
          response.status,
          "FREE_LIMIT",
          errorData.message || "Osiągnięto limit planu darmowego"
        );
      }

      if (errorData?.error === "ai_limit") {
        throw new APIError(
          response.status,
          "AI_LIMIT",
          errorData.message || "Osiągnięto dzienny limit AI"
        );
      }

      throw new APIError(
        response.status,
        errorData?.error || "UNKNOWN",
        errorData?.message || `HTTP ${response.status}`,
        errorData
      );
    }

    // Parse JSON response
    const data = await response.json();
    return data as T;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }

    // Network or other errors
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error(`API request failed: ${endpoint}`, { error: errorMessage });
    throw new APIError(
      0,
      "NETWORK_ERROR",
      "Błąd połączenia. Sprawdź internet i spróbuj ponownie."
    );
  }
}

/**
 * Tasks API
 */
export const tasksApi = {
  /** Get all user tasks with subtasks */
  getAll: () => apiRequest<Task[]>('/tasks'),

  /** Create new task */
  create: (data: CreateTaskRequest) => 
    apiRequest<Task>('/tasks', { method: 'POST', body: data }),

  /** Update task or subtask - returns completion metadata when marking as DONE */
  update: (id: string, data: UpdateTaskRequest) => 
    apiRequest<Task & { xpGained?: number; bonuses?: string[]; levelUp?: boolean; newLevel?: number; isTaskComplete?: boolean }>(`/tasks/${id}`, { method: 'PATCH', body: data }),

  /** Reorder subtasks */
  reorder: (orderedIds: string[]) => 
    apiRequest<void>('/tasks/reorder', { method: 'POST', body: { orderedIds } }),

  /** Delete task (soft delete) */
  delete: (id: string) => 
    apiRequest<void>(`/tasks/${id}`, { method: 'DELETE' }),

  /** Get task queue */
  getQueue: () => apiRequest<QueuedTask[]>('/tasks/queue'),

  /** Activate queued task */
  activateQueued: (taskId: string) => 
    apiRequest<void>(`/tasks/queue/${taskId}/activate`, { method: 'POST' }),

  /** Get trashed tasks */
  getTrash: () => apiRequest<Task[]>('/tasks/trash'),

  /** Restore from trash */
  restore: (id: string) => 
    apiRequest<void>(`/tasks/${id}/restore`, { method: 'POST' }),

  /** Break a step into sub-steps via AI */
  substep: (stepId: string) =>
    apiRequest<void>('/substep', { method: 'POST', body: { stepId } }),
};

/**
 * User API
 */
export const userApi = {
  /** Get user stats */
  getStats: () => apiRequest<UserStatsResponse>('/user/stats'),

  /** Check if onboarding is done */
  getOnboardingStatus: () => 
    apiRequest<{ onboardingDone: boolean }>('/user/onboarding'),

  /** Mark onboarding as complete */
  completeOnboarding: () => 
    apiRequest<void>('/user/onboarding', { method: 'POST' }),

  /** Get daily checkin status */
  getCheckinStatus: () => 
    apiRequest<{ done: boolean }>('/user/checkin'),

  /** Submit daily checkin */
  submitCheckin: (data: CheckinRequest) => 
    apiRequest<void>('/user/checkin', { method: 'POST', body: data }),

  /** Get checkin summary (evening) */
  getCheckinSummary: () => 
    apiRequest<CheckinSummary>('/user/checkin/summary'),

  /** Get streak freeze status */
  getStreakFreeze: () => 
    apiRequest<{ active: boolean }>('/user/streak-freeze'),

  /** Activate streak freeze */
  activateStreakFreeze: () => 
    apiRequest<{ ok: boolean }>('/user/streak-freeze', { method: 'POST' }),

  /** Check for new achievements */
  checkAchievements: () => 
    apiRequest<{ newAchievements: Achievement[] }>('/user/achievements/check', { method: 'POST' }),
};

/**
 * AI API
 */
export const aiApi = {
  /** Decompose task into steps */
  decompose: (data: DecomposeRequest) => 
    apiRequest<DecomposeResponse>('/decompose', { method: 'POST', body: data }),

  /** AI Chat */
  chat: (messages: { role: string; content: string }[]) => 
    apiRequest<{ reply: string }>('/ai-chat', { method: 'POST', body: { messages } }),

  /** Get daily plan from AI */
  getDailyPlan: () => 
    apiRequest<DailyPlanResponse>('/ai-daily-plan', { method: 'POST' }),

  /** Crisis mode - emergency plan */
  getCrisisPlan: (data: CrisisRequest) => 
    apiRequest<{ steps: CrisisStep[]; aiGenerated: boolean }>('/crisis', { method: 'POST', body: data }),

  /** Get weekly report */
  getWeeklyReport: () => 
    apiRequest<WeeklyReportResponse>('/weekly-report'),
};

/**
 * Projects API
 */
export const projectsApi = {
  /** Get all projects */
  getAll: () => apiRequest<Project[]>('/projects'),

  /** Create project */
  create: (data: CreateProjectRequest) => 
    apiRequest<Project>('/projects', { method: 'POST', body: data }),
};

/**
 * Habits API
 */
export const habitsApi = {
  /** Get all habits */
  getAll: () => apiRequest<Habit[]>('/habits'),

  /** Log habit */
  log: (habitId: string) => 
    apiRequest<void>(`/habits/${habitId}/log`, { method: 'POST' }),
};

/**
 * Energy & Distraction API
 */
export const trackingApi = {
  /** Log energy level */
  logEnergy: (level: number, note?: string) => 
    apiRequest<void>('/energy', { method: 'POST', body: { level, note } }),

  /** Log distraction */
  logDistraction: (type: string, note?: string, duration?: number) => 
    apiRequest<void>('/distraction', { method: 'POST', body: { type, note, duration } }),
};

// Types (simplified for API client)
interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  tags: string[];
  subtasks: Array<{
    id: string;
    title: string;
    estimatedMinutes: number | null;
    status: string;
    order: number;
    notes: string | null;
  }>;
}

interface QueuedTask {
  id: string;
  title: string;
  priority: string;
  scheduledFor: string | null;
  createdAt: string;
}

interface UserStatsResponse {
  totalXP: number;
  level: number;
  streakDays: number;
  daysSinceLastActive: number;
  lastActiveDate: string | null;
}

import type { Achievement } from "@/lib/achievements";

interface CheckinRequest {
  mood: number;
  notes: string;
  plannedTasks: string[];
}

interface CheckinSummary {
  summary: string;
  tip: string;
  xpToday: number;
  doneCount: number;
}

interface DecomposeRequest {
  title: string;
  mood: string;
  dueDate?: string;
}

interface DecomposeResponse {
  steps: Array<{ title: string; estimatedMinutes: number }>;
  tag: string | null;
}

interface DailyPlanResponse {
  plan: string;
  estimatedMinutes: number;
}

interface CrisisRequest {
  blocking?: string;
  timeAvailable?: string;
  mustDo: string;
}

interface CrisisStep {
  title: string;
  estimatedMinutes: number;
}

interface WeeklyReportResponse {
  summary: string;
  insights: string[];
  xpTotal: number;
}

interface Project {
  id: string;
  name: string;
  color: string;
}

interface Habit {
  id: string;
  name: string;
  emoji: string;
  streakDays: number;
}

interface CreateTaskRequest {
  title: string;
  steps?: Array<{ title: string; estimatedMinutes?: number }>;
  priority?: string;
  dueDate?: string;
  tag?: string;
  recurringRule?: string;
  projectId?: string;
  queue?: boolean;
}

interface UpdateTaskRequest {
  title?: string;
  status?: string;
  priority?: string;
  dueDate?: string;
  notes?: string;
}

interface CreateProjectRequest {
  name: string;
  description?: string;
  color?: string;
  deadline?: string;
}

// Default export
export const api = {
  tasks: tasksApi,
  user: userApi,
  ai: aiApi,
  projects: projectsApi,
  habits: habitsApi,
  tracking: trackingApi,
};

export default api;
