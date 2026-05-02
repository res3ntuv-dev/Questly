import { db } from "@/lib/db";
import type { Task, Priority } from "@/types/entities";

export interface CreateTaskData {
  userId: string;
  title: string;
  steps?: { title: string; estimatedMinutes?: number }[];
  projectId?: string;
  dueDate?: string;
  priority?: Priority;
  tag?: string;
  recurringRule?: string;
}

export class TaskService {
  /**
   * Get all top-level tasks for user with their subtasks
   */
  async getUserTasks(userId: string): Promise<Task[]> {
    const tasks = await db.task.findMany({
      where: { 
        userId, 
        parentTaskId: null, 
        deletedAt: null 
      },
      include: { 
        subtasks: { 
          where: { deletedAt: null },
          orderBy: { order: "asc" } 
        } 
      },
      orderBy: { createdAt: "desc" },
    });

    return tasks.map(t => this.transformTask(t));
  }

  /**
   * Create new task with optional subtasks
   */
  async createTask(data: CreateTaskData): Promise<Task> {
    const normalizedPriority = this.normalizePriority(data.priority);

    const task = await db.task.create({
      data: {
        userId: data.userId,
        title: data.title,
        projectId: data.projectId || null,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        priority: normalizedPriority,
        tags: data.tag ? [data.tag] : [],
        recurringRule: data.recurringRule ?? null,
        subtasks: data.steps?.length
          ? {
              create: data.steps.map((s, i) => ({
                userId: data.userId,
                title: s.title,
                estimatedMinutes: s.estimatedMinutes || null,
                order: i,
              })),
            }
          : undefined,
      },
      include: { subtasks: { orderBy: { order: "asc" } } },
    });

    return this.transformTask(task);
  }

  /**
   * Complete a subtask
   */
  async completeSubtask(userId: string, subtaskId: string): Promise<boolean> {
    const subtask = await db.task.findUnique({
      where: { id: subtaskId },
      include: { parent: { include: { subtasks: true } } },
    });

    if (!subtask || subtask.userId !== userId) {
      throw new Error("Subtask not found");
    }

    // Mark subtask as done
    await db.task.update({
      where: { id: subtaskId },
      data: { status: "DONE" },
    });

    // Check if all subtasks are done
    if (subtask.parent) {
      const remainingSubtasks = subtask.parent.subtasks.filter(
        (s: { id: string; status: string }) => s.status !== "DONE" && s.id !== subtaskId
      );
      
      if (remainingSubtasks.length === 0) {
        await this.completeTask(userId, subtask.parent.id);
        return true; // Task fully complete
      }
    }

    return false; // Only subtask complete
  }

  /**
   * Mark entire task as complete
   */
  async completeTask(userId: string, taskId: string): Promise<void> {
    const task = await db.task.findUnique({
      where: { id: taskId },
      include: { subtasks: true },
    });

    if (!task || task.userId !== userId) {
      throw new Error("Task not found");
    }

    // Mark any remaining subtasks as done (single query instead of N+1)
    const incompleteIds = task.subtasks
      .filter((s) => s.status !== "DONE")
      .map((s) => s.id);
    if (incompleteIds.length > 0) {
      await db.task.updateMany({
        where: { id: { in: incompleteIds } },
        data: { status: "DONE" },
      });
    }

    // Mark task as done
    await db.task.update({
      where: { id: taskId },
      data: { status: "DONE" },
    });
  }

  /**
   * Skip a subtask
   */
  async skipSubtask(userId: string, subtaskId: string): Promise<void> {
    const subtask = await db.task.findUnique({
      where: { id: subtaskId },
    });

    if (!subtask || subtask.userId !== userId) {
      throw new Error("Subtask not found");
    }

    await db.task.update({
      where: { id: subtaskId },
      data: { status: "SKIPPED" },
    });
  }

  /**
   * Reorder subtasks within a task
   */
  async reorderSubtasks(userId: string, orderedIds: string[]): Promise<void> {
    // Verify all subtasks belong to user
    const subtasks = await db.task.findMany({
      where: { id: { in: orderedIds } },
    });

    if (subtasks.some((s) => s.userId !== userId)) {
      throw new Error("Unauthorized");
    }

    // Update orders
    await Promise.all(
      orderedIds.map((id, index) =>
        db.task.update({
          where: { id },
          data: { order: index },
        })
      )
    );
  }

  /**
   * Get active task (first non-completed top-level task)
   */
  async getActiveTask(userId: string): Promise<Task | null> {
    const task = await db.task.findFirst({
      where: {
        userId,
        status: { notIn: ["DONE", "SKIPPED"] },
        deletedAt: null,
        parentTaskId: null,
      },
      include: { subtasks: { orderBy: { order: "asc" } } },
      orderBy: { createdAt: "desc" },
    });

    return task ? this.transformTask(task) : null;
  }

  /**
   * Count active tasks for user
   */
  async countActiveTasks(userId: string): Promise<number> {
    return db.task.count({
      where: {
        userId,
        parentTaskId: null,
        status: { in: ["PENDING", "IN_PROGRESS"] },
        deletedAt: null,
      },
    });
  }

  private transformTask(prismaTask: {
    id: string;
    title: string;
    status: string;
    priority: string;
    dueDate: Date | null;
    tags: string[];
    projectId: string | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    subtasks?: {
      id: string;
      title: string;
      estimatedMinutes: number | null;
      status: string;
      order: number;
      notes: string | null;
    }[];
  }): Task {
    return {
      id: prismaTask.id,
      title: prismaTask.title,
      status: prismaTask.status as Task["status"],
      priority: prismaTask.priority as Task["priority"],
      dueDate: prismaTask.dueDate?.toISOString() ?? null,
      tags: prismaTask.tags ?? [],
      subtasks: (prismaTask.subtasks ?? []).map((s) => ({
        id: s.id,
        title: s.title,
        estimatedMinutes: s.estimatedMinutes,
        status: s.status as import("@/types/entities").StepStatus,
        order: s.order,
        notes: s.notes,
      })),
      notes: prismaTask.notes,
      projectId: prismaTask.projectId,
      createdAt: prismaTask.createdAt.toISOString(),
      updatedAt: prismaTask.updatedAt.toISOString(),
    };
  }

  private normalizePriority(priority?: string): Priority {
    const priorityMap: Record<string, Priority> = {
      LOW: "LOW",
      NORMAL: "NORMAL",
      MEDIUM: "NORMAL",
      HIGH: "HIGH",
      URGENT: "URGENT",
    };
    return priorityMap[priority?.toUpperCase() ?? ""] ?? "NORMAL";
  }
}
