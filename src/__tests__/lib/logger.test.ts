import { describe, it, expect, beforeEach } from "vitest";
import { logger } from "@/lib/logger";

describe("Logger", () => {
  let originalNodeEnv: string | undefined;

  beforeEach(() => {
    originalNodeEnv = process.env.NODE_ENV;
  });

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
  });

  describe("in development mode", () => {
    beforeEach(() => {
      process.env.NODE_ENV = "development";
    });

    it("should log error messages", () => {
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      
      logger.error("Test error", { key: "value" }, "user123");
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining("[") +
        expect.stringContaining("ERROR") +
        expect.stringContaining("[user:user123]") +
        expect.stringContaining("Test error") +
        expect.stringContaining('{"key":"value"}')
      );
      
      consoleSpy.mockRestore();
    });

    it("should log warning messages", () => {
      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      
      logger.warn("Test warning", { key: "value" });
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining("WARN") +
        expect.stringContaining("Test warning") +
        expect.stringContaining('{"key":"value"}')
      );
      
      consoleSpy.mockRestore();
    });

    it("should log info messages", () => {
      const consoleSpy = vi.spyOn(console, "info").mockImplementation(() => {});
      
      logger.info("Test info");
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining("INFO") +
        expect.stringContaining("Test info")
      );
      
      consoleSpy.mockRestore();
    });

    it("should log debug messages", () => {
      const consoleSpy = vi.spyOn(console, "debug").mockImplementation(() => {});
      
      logger.debug("Test debug");
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining("DEBUG") +
        expect.stringContaining("Test debug")
      );
      
      consoleSpy.mockRestore();
    });
  });

  describe("in production mode", () => {
    beforeEach(() => {
      process.env.NODE_ENV = "production";
    });

    it("should log errors as JSON in production", () => {
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      
      logger.error("Test error", { key: "value" }, "user123");
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('"level":"error"') +
        expect.stringContaining('"message":"Test error"') +
        expect.stringContaining('"userId":"user123"') +
        expect.stringContaining('"key":"value"')
      );
      
      consoleSpy.mockRestore();
    });

    it("should not log info messages in production", () => {
      const consoleSpy = vi.spyOn(console, "info").mockImplementation(() => {});
      
      logger.info("Test info");
      
      expect(consoleSpy).not.toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });

    it("should not log debug messages in production", () => {
      const consoleSpy = vi.spyOn(console, "debug").mockImplementation(() => {});
      
      logger.debug("Test debug");
      
      expect(consoleSpy).not.toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
  });

  describe("API-specific methods", () => {
    it("should log API errors with proper context", () => {
      process.env.NODE_ENV = "development";
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      
      const error = new Error("API failed");
      logger.apiError("/api/test", error, "user123");
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining("API Error: /api/test") +
        expect.stringContaining('"error":"API failed"')
      );
      
      consoleSpy.mockRestore();
    });

    it("should log API warnings", () => {
      process.env.NODE_ENV = "development";
      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      
      logger.apiWarn("/api/test", "Rate limit approaching", "user123");
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining("API Warning: /api/test - Rate limit approaching")
      );
      
      consoleSpy.mockRestore();
    });
  });
});
