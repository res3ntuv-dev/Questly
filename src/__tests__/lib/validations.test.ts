import { describe, it, expect } from "vitest";
import { 
  registerSchema, 
  loginSchema, 
  createTaskSchema, 
  aiChatSchema,
  validateRequest 
} from "@/lib/validations";
import { NextRequest } from "next/server";

describe("Validation Schemas", () => {
  describe("registerSchema", () => {
    it("should validate correct registration data", async () => {
      const validData = {
        name: "John Doe",
        email: "john@example.com",
        password: "password123"
      };

      const result = registerSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject invalid email", async () => {
      const invalidData = {
        name: "John Doe",
        email: "invalid-email",
        password: "password123"
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("Nieprawidłowy format email");
      }
    });

    it("should reject short password", async () => {
      const invalidData = {
        name: "John Doe",
        email: "john@example.com",
        password: "123"
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("co najmniej 8 znaków");
      }
    });
  });

  describe("createTaskSchema", () => {
    it("should validate correct task data", async () => {
      const validData = {
        title: "Test task",
        priority: "HIGH",
        steps: [
          { title: "Step 1", estimatedMinutes: 15 },
          { title: "Step 2", estimatedMinutes: 30 }
        ]
      };

      const result = createTaskSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject empty title", async () => {
      const invalidData = {
        title: "",
        priority: "HIGH"
      };

      const result = createTaskSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("Tytuł jest wymagany");
      }
    });
  });

  describe("aiChatSchema", () => {
    it("should validate correct chat messages", async () => {
      const validData = {
        messages: [
          { role: "user" as const, content: "Hello" },
          { role: "assistant" as const, content: "Hi there!" }
        ]
      };

      const result = aiChatSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject empty messages array", async () => {
      const invalidData = {
        messages: []
      };

      const result = aiChatSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("co najmniej jedna wiadomość");
      }
    });
  });
});

describe("validateRequest helper", () => {
  it("should validate correct request data", async () => {
    const mockRequest = new NextRequest("http://localhost", {
      method: "POST",
      body: JSON.stringify({
        name: "John Doe",
        email: "john@example.com",
        password: "password123"
      }),
      headers: {
        "Content-Type": "application/json"
      }
    });

    const result = await validateRequest(mockRequest, registerSchema);
    expect(result.error).toBeUndefined();
    expect(result.data).toBeDefined();
    expect(result.data?.email).toBe("john@example.com");
  });

  it("should return error for invalid data", async () => {
    const mockRequest = new NextRequest("http://localhost", {
      method: "POST",
      body: JSON.stringify({
        name: "John Doe",
        email: "invalid-email",
        password: "123"
      }),
      headers: {
        "Content-Type": "application/json"
      }
    });

    const result = await validateRequest(mockRequest, registerSchema);
    expect(result.data).toBeUndefined();
    expect(result.error).toBeDefined();
    expect(result.error?.status).toBe(400);
  });

  it("should handle malformed JSON", async () => {
    const mockRequest = new NextRequest("http://localhost", {
      method: "POST",
      body: "invalid json",
      headers: {
        "Content-Type": "application/json"
      }
    });

    const result = await validateRequest(mockRequest, registerSchema);
    expect(result.data).toBeUndefined();
    expect(result.error).toBeDefined();
    expect(result.error?.message).toContain("Nieprawidłowy format JSON");
  });
});
