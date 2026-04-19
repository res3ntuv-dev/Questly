import { z } from "zod";

// Auth schemas
export const registerSchema = z.object({
  name: z.string().min(1, "Imię jest wymagane").max(100, "Imię zbyt długie").optional(),
  email: z.string().email("Nieprawidłowy format email"),
  password: z.string().min(8, "Hasło musi mieć co najmniej 8 znaków").max(100, "Hasło zbyt długie"),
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
    estimatedMinutes: z.number().min(1, "Czas musi być dodatni").max(480, "Maksymalnie 8 godzin").optional(),
  })).optional(),
  projectId: z.string().cuid("Nieprawidłowe ID projektu").optional().nullable(),
  dueDate: z.string().datetime("Nieprawidłowa data").optional().nullable(),
  priority: z.enum(["LOW", "NORMAL", "MEDIUM", "HIGH", "URGENT"]).optional(),
  tag: z.string().max(50, "Tag zbyt długi").optional(),
  recurringRule: z.string().max(200, "Zasada powtarzania zbyt długa").optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1, "Tytuł jest wymagany").max(500, "Tytuł zbyt długi").optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "DONE", "SKIPPED"]).optional(),
  priority: z.enum(["LOW", "NORMAL", "MEDIUM", "HIGH", "URGENT"]).optional(),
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
