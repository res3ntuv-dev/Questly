import { z } from "zod";

// Auth schemas
export const registerSchema = z.object({
  name: z.string().min(1, "Imię jest wymagane").max(100, "Imię zbyt długie").optional(),
  email: z.string().email("Nieprawidłowy format email"),
  password: z.string()
    .min(8, "Hasło musi mieć co najmniej 8 znaków")
    .max(100, "Hasło zbyt długie")
    .regex(/[a-z]/, "Hasło musi zawierać małą literę")
    .regex(/[A-Z]/, "Hasło musi zawierać wielką literę")
    .regex(/[0-9]/, "Hasło musi zawierać cyfrę")
    .regex(/[^A-Za-z0-9]/, "Hasło musi zawierać znak specjalny"),
});

export const loginSchema = z.object({
  email: z.string().email("Nieprawidłowy format email"),
  password: z.string().min(1, "Hasło jest wymagane"),
});

// Task schemas
export const createTaskSchema = z.object({
  title: z.string().min(1, "Tytuł jest wymagany").max(500, "Tytuł zbyt długi"),
  steps: z.array(z.object({
    title: z.string().min(1, "Krok jest wymagany").max(200, "Krok zbyt długi"),
    estimatedMinutes: z.number().min(1, "Czas musi być dodatni").max(480, "Maksymalnie 8 godzin").optional().nullable(),
  })).optional(),
  projectId: z.string().cuid("Nieprawidłowe ID projektu").optional().nullable(),
  dueDate: z.string().datetime("Nieprawidłowa data").optional().nullable(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).optional(),
  tag: z.string().max(50, "Tag zbyt długi").optional(),
  recurringRule: z.string().max(200, "Zasada powtarzania zbyt długa").optional(),
  queue: z.boolean().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1, "Tytuł jest wymagany").max(500, "Tytuł zbyt długi").optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "DONE", "SKIPPED"]).optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).optional(),
  dueDate: z.string().datetime("Nieprawidłowa data").optional().nullable(),
  notes: z.string().max(2000, "Notatki zbyt długie").optional(),
});

// Project schemas
export const createProjectSchema = z.object({
  name: z.string().min(1, "Nazwa jest wymagana").max(100, "Nazwa zbyt długa"),
  description: z.string().max(500, "Opis zbyt długi").optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Nieprawidłowy format koloru").optional(),
  deadline: z.string().datetime("Nieprawidłowa data").optional().nullable(),
});

// AI Chat schemas
export const aiChatSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().min(1, "Wiadomość nie może być pusta").max(2000, "Wiadomość zbyt długa"),
  })).min(1, "Potrzebna co najmniej jedna wiadomość").max(20, "Zbyt wiele wiadomości"),
});

// Distraction schemas
export const createDistractionSchema = z.object({
  type: z.string().min(1, "Typ jest wymagany").max(50, "Typ zbyt długi"),
  note: z.string().max(200, "Notatka zbyt długa").optional(),
  duration: z.number().min(1, "Czas musi być dodatni").max(480, "Maksymalnie 8 godzin").optional(),
});

// Energy schemas
export const createEnergySchema = z.object({
  level: z.number().min(1, "Poziom musi być między 1-5").max(5, "Poziom musi być między 1-5"),
  note: z.string().max(200, "Notatka zbyt długa").optional(),
});

// Habit schemas
export const createHabitSchema = z.object({
  name: z.string().min(1, "Nazwa jest wymagana").max(100, "Nazwa zbyt długa"),
  emoji: z.string().max(10, "Emoji zbyt długie").optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Nieprawidłowy format koloru").optional(),
});

// User context schemas
export const updateAIContextSchema = z.object({
  contextJSON: z.string().max(5000, "Kontekst zbyt długi"),
});

// Crisis mode schema
export const crisisSchema = z.object({
  blocking: z.string().max(500, "Opis blokady zbyt długi").optional(),
  timeAvailable: z.string().max(100, "Czas zbyt długi").optional(),
  mustDo: z.string().min(1, "Opis zadania jest wymagany").max(500, "Opis zadania zbyt długi"),
});

// Decompose schema
export const decomposeSchema = z.object({
  title: z.string().min(1, "Tytuł jest wymagany").max(500, "Tytuł zbyt długi"),
  mood: z.enum(["great", "ok", "bad"]).optional(),
  dueDate: z.string().datetime("Nieprawidłowa data").optional().nullable(),
});

// Demo decompose schema
export const demoDecomposeSchema = z.object({
  title: z.string().min(1, "Tytuł jest wymagany").max(200, "Tytuł zbyt długi"),
});

// Suggest priority schema
export const suggestPrioritySchema = z.object({
  title: z.string().min(1, "Tytuł jest wymagany").max(500, "Tytuł zbyt długi"),
});

// Substep schema
export const substepSchema = z.object({
  stepId: z.string().min(1, "ID kroku jest wymagane"),
});

// Checkin schema
export const checkinSchema = z.object({
  mood: z.number().min(1).max(5).optional().nullable(),
  notes: z.string().max(2000, "Notatki zbyt długie").optional().nullable(),
  plannedTasks: z.array(z.string().max(200)).max(20).optional(),
});

// Push subscription schema
export const pushSubscriptionSchema = z.object({
  endpoint: z.string().url("Nieprawidłowy endpoint").max(2000),
  keys: z.object({
    p256dh: z.string().min(1).max(500),
    auth: z.string().min(1).max(500),
  }),
});

// Push unsubscribe schema
export const pushUnsubscribeSchema = z.object({
  endpoint: z.string().url("Nieprawidłowy endpoint").max(2000).optional(),
});

// Buddy nudge schema
export const buddyNudgeSchema = z.object({
  targetEmail: z.string().email("Nieprawidłowy email"),
  message: z.string().max(100, "Wiadomość zbyt długa").optional(),
});

// Task notes schema
export const taskNotesSchema = z.object({
  notes: z.string().max(5000, "Notatka zbyt długa").nullable().optional(),
});

// Task reorder schema
export const taskReorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).max(500, "Zbyt wiele elementów"),
});

// Task reschedule schema
export const taskRescheduleSchema = z.object({
  taskId: z.string().min(1, "ID zadania jest wymagane"),
});

// Forgot password schema
export const forgotPasswordSchema = z.object({
  email: z.string().email("Nieprawidłowy email"),
});

// Reset password schema
export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token jest wymagany"),
  password: z.string()
    .min(8, "Hasło musi mieć min. 8 znaków")
    .max(100, "Hasło zbyt długie")
    .regex(/[a-z]/, "Hasło musi zawierać małą literę")
    .regex(/[A-Z]/, "Hasło musi zawierać wielką literę")
    .regex(/[0-9]/, "Hasło musi zawierać cyfrę")
    .regex(/[^A-Za-z0-9]/, "Hasło musi zawierać znak specjalny"),
});

// Admin review schemas
export const adminReviewPatchSchema = z.object({
  id: z.string().min(1, "ID jest wymagane"),
  approved: z.boolean(),
});

export const adminReviewDeleteSchema = z.object({
  id: z.string().min(1, "ID jest wymagane"),
});

// Project creation (used in /api/projects POST)
export const projectCreateSchema = z.object({
  name: z.string().min(1, "Nazwa jest wymagana").max(100, "Nazwa zbyt długa"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Nieprawidłowy format koloru").optional(),
});

// Prompt injection protection for AI endpoints
export function sanitizeForAI(input: string): string {
  // Remove common prompt injection patterns
  const dangerousPatterns = [
    /ignore previous instructions/gi,
    /disregard (all|previous) (instructions|rules)/gi,
    /system prompt/gi,
    /you are now/gi,
    /new role/gi,
    /\/system/gi,
    /<system>/gi,
    /\[system\]/gi,
    /\{system\}/gi,
    /base64|base_64|b64/gi,
    /decode|decrypt/gi,
    /fromCharCode|atob|btoa/gi,
    /\n\n(system|assistant|user):/gi,
    /---\s*\n\s*system:/gi,
    /├/g,
    /└/g,
    /[\u200B-\u200D\uFEFF]/g,
    /[\u202A-\u202E]/g,
  ];

  let sanitized = input;
  for (const pattern of dangerousPatterns) {
    sanitized = sanitized.replace(pattern, "[...]");
  }

  // Collapse excessive newlines (chaining attack prevention)
  sanitized = sanitized.replace(/\n{3,}/g, "\n\n");

  // Limit length
  return sanitized.slice(0, 500);
}

// Helper function to validate request body
export async function validateRequest<T>(req: Request, schema: z.ZodSchema<T>): Promise<{
  data?: T;
  error?: { message: string; status: number };
}> {
  try {
    const body = await req.json();
    const result = schema.safeParse(body);
    
    if (!result.success) {
      const firstError = result.error.issues[0];
      return {
        error: {
          message: firstError.message,
          status: 400
        }
      };
    }
    
    return { data: result.data };
  } catch {
    return {
      error: {
        message: "Nieprawidłowy format JSON",
        status: 400
      }
    };
  }
}
