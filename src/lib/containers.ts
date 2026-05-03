import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import Redis from "ioredis";
import { logger } from "@/lib/logger";

// Database container
class DatabaseContainer {
  private static instance: PrismaClient | null = null;

  static getInstance(): PrismaClient {
    if (!this.instance) {
      if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not set");
      }
      
      const pool = new Pool({ 
        connectionString: process.env.DATABASE_URL,
        max: 20, // Connection pool limit
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      });
      const adapter = new PrismaPg(pool);
      
      this.instance = new PrismaClient({ 
        adapter,
        // Only log errors to prevent potential data leaks in logs
        log: ["error"],
      });
    }
    
    return this.instance;
  }

  static async disconnect(): Promise<void> {
    if (this.instance) {
      await this.instance.$disconnect();
      this.instance = null;
    }
  }
}

// Redis container
class RedisContainer {
  private static instance: Redis | null = null;

  static getInstance(): Redis | null {
    if (!this.instance && process.env.REDIS_URL) {
      this.instance = new Redis(process.env.REDIS_URL, { 
        maxRetriesPerRequest: 3,
        lazyConnect: true,
        reconnectOnError: (err) => {
          const targetError = "READONLY";
          return err.message.includes(targetError);
        },
      });

      this.instance.on("error", (err) => {
        console.error("Redis connection error:", err);
      });

      this.instance.on("connect", () => {
        logger.info("Redis connected");
      });
    }
    
    return this.instance;
  }

  static async disconnect(): Promise<void> {
    if (this.instance) {
      await this.instance.quit();
      this.instance = null;
    }
  }
}

// Dependency injection container
export class DIContainer {
  static getDatabase(): PrismaClient {
    return DatabaseContainer.getInstance();
  }

  static getRedis(): Redis | null {
    return RedisContainer.getInstance();
  }

  static async disconnectAll(): Promise<void> {
    await Promise.all([
      DatabaseContainer.disconnect(),
      RedisContainer.disconnect(),
    ]);
  }
}

// Singleton exports — use globalThis to survive hot-reload without creating
// multiple PrismaClient / Redis instances, and to avoid executing Node.js-only
// constructors at import time (which crashes Edge Runtime).
declare global {
  // eslint-disable-next-line no-var
  var __questlyDb: PrismaClient | undefined;
  // eslint-disable-next-line no-var
  var __questlyRedis: Redis | null | undefined;
}

export const db: PrismaClient =
  globalThis.__questlyDb ?? (globalThis.__questlyDb = DIContainer.getDatabase());

export const redis: Redis | null =
  globalThis.__questlyRedis !== undefined
    ? globalThis.__questlyRedis
    : (globalThis.__questlyRedis = DIContainer.getRedis());
