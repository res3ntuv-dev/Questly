/**
 * Database query timeout utilities
 * Prevents long-running queries from blocking the event loop
 */

import { db } from "@/lib/db";

export class QueryTimeoutError extends Error {
  constructor(public readonly timeoutMs: number) {
    super(`Query timed out after ${timeoutMs}ms`);
    this.name = "QueryTimeoutError";
  }
}

/**
 * Wraps a Prisma query with a timeout
 * @param queryFn Function that performs the Prisma query
 * @param timeoutMs Timeout in milliseconds (default: 5000)
 * @returns Query result or throws QueryTimeoutError
 */
export async function withTimeout<T>(
  queryFn: () => Promise<T>,
  timeoutMs: number = 5000
): Promise<T> {
  return Promise.race([
    queryFn(),
    new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(new QueryTimeoutError(timeoutMs));
      }, timeoutMs);
    }),
  ]);
}

/**
 * Prisma client extensions with timeout wrappers for common operations
 * Use for admin queries or any potentially slow operations
 */
export const safeDb = {
  user: {
    count: (args?: Parameters<typeof db.user.count>[0]) =>
      withTimeout(() => db.user.count(args), 3000),
    findMany: (args?: Parameters<typeof db.user.findMany>[0]) =>
      withTimeout(() => db.user.findMany(args), 5000),
  },
  task: {
    count: (args?: Parameters<typeof db.task.count>[0]) =>
      withTimeout(() => db.task.count(args), 3000),
    findMany: (args?: Parameters<typeof db.task.findMany>[0]) =>
      withTimeout(() => db.task.findMany(args), 5000),
    groupBy: (args: Parameters<typeof db.task.groupBy>[0]) =>
      withTimeout(() => db.task.groupBy(args), 10000),
  },
  subscription: {
    findMany: (args?: Parameters<typeof db.subscription.findMany>[0]) =>
      withTimeout(() => db.subscription.findMany(args), 3000),
  },
};
