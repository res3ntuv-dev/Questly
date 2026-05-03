// Centralized entity types for Questly
// Previously scattered across components

export type StepStatus = "PENDING" | "IN_PROGRESS" | "DONE" | "SKIPPED";
export type TaskStatus = "PENDING" | "IN_PROGRESS" | "DONE" | "SKIPPED";
export type Priority = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export interface Step {
  id: string;
  title: string;
  estimatedMinutes: number | null;
  status: StepStatus;
  order: number;
  notes: string | null;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null;
  tags: string[];
  subtasks: Step[];
  notes?: string | null;
  recurringRule?: string | null;
  projectId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserStats {
  totalXP: number;
  level: number;
  streakDays: number;
  daysSinceLastActive: number;
}

export interface Project {
  id: string;
  name: string;
  color: string;
}

export interface QueuedTask {
  id: string;
  title: string;
  priority: Priority;
  scheduledFor: string | null;
  createdAt: string;
}

export interface CheckinSummary {
  summary: string;
  tip: string;
  xpToday: number;
  doneCount: number;
}

export interface AIContext {
  contextJSON: string;
}
