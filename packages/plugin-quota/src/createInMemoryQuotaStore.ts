import type { QuotaStore } from "@better-permission/types";

/**
 * In-memory QuotaStore for development and testing.
 */
export function createInMemoryQuotaStore(): QuotaStore {
  const data = new Map<string, number>();

  function key(userId: string, action: string, periodKey: string): string {
    return `${userId}:${action}:${periodKey}`;
  }

  return {
    async getUsage(userId: string, action: string, periodKey: string): Promise<number> {
      return data.get(key(userId, action, periodKey)) ?? 0;
    },
    async increment(userId: string, action: string, periodKey: string): Promise<void> {
      const k = key(userId, action, periodKey);
      data.set(k, (data.get(k) ?? 0) + 1);
    },
  };
}
