import * as Sentry from "@sentry/nextjs";

type LogLevel = "error" | "warn" | "info" | "debug";

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, any>;
  userId?: string;
}

class Logger {
  private isDevelopment: boolean;

  constructor() {
    this.isDevelopment = process.env.NODE_ENV === "development";
  }

  private formatMessage(entry: LogEntry): string {
    const { timestamp, level, message, context, userId } = entry;
    const contextStr = context ? ` ${JSON.stringify(context)}` : "";
    const userStr = userId ? ` [user:${userId}]` : "";
    return `[${timestamp}] ${level.toUpperCase()}${userStr} ${message}${contextStr}`;
  }

  private createLogEntry(level: LogLevel, message: string, context?: Record<string, any>, userId?: string): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      userId,
    };
  }

  error(message: string, context?: Record<string, any>, userId?: string): void {
    const entry = this.createLogEntry("error", message, context, userId);
    if (this.isDevelopment) {
      console.error(this.formatMessage(entry));
    } else {
      console.error(JSON.stringify(entry));
      Sentry.captureMessage(message, {
        level: "error",
        extra: context,
        user: userId ? { id: userId } : undefined,
      });
    }
  }

  warn(message: string, context?: Record<string, any>, userId?: string): void {
    const entry = this.createLogEntry("warn", message, context, userId);
    if (this.isDevelopment) {
      console.warn(this.formatMessage(entry));
    } else {
      // In production, warnings might be sent to monitoring
      if (typeof window === "undefined") {
        console.warn(JSON.stringify(entry));
      }
    }
  }

  info(message: string, context?: Record<string, any>, userId?: string): void {
    const entry = this.createLogEntry("info", message, context, userId);
    if (this.isDevelopment) {
      console.info(this.formatMessage(entry));
    }
    // Info logs typically not needed in production
  }

  debug(message: string, context?: Record<string, any>, userId?: string): void {
    if (this.isDevelopment) {
      const entry = this.createLogEntry("debug", message, context, userId);
      console.debug(this.formatMessage(entry));
    }
    // Debug logs never in production
  }

  // API-specific logging methods
  apiError(endpoint: string, error: any, userId?: string): void {
    this.error(`API Error: ${endpoint}`, {
      error: error.message || error,
      stack: error.stack,
    }, userId);
  }

  apiWarn(endpoint: string, message: string, userId?: string): void {
    this.warn(`API Warning: ${endpoint} - ${message}`, {}, userId);
  }

  apiInfo(endpoint: string, message: string, userId?: string): void {
    this.info(`API: ${endpoint} - ${message}`, {}, userId);
  }
}

// Export singleton instance
export const logger = new Logger();

// Export type for use in other modules
export type { LogLevel, LogEntry };
