import type { BreakglassStore } from "@better-permission/types";

interface RecordEntry {
  userId: string;
  action: string;
  justification: string;
  expiresAt: Date;
}

/**
 * In-memory BreakglassStore for development and testing.
 */
export function createInMemoryBreakglassStore(): BreakglassStore & {
  hasActiveBypass(userId: string): Promise<boolean>;
} {
  const records: RecordEntry[] = [];

  return {
    async record(
      userId: string,
      action: string,
      justification: string,
      expiresAt: Date
    ): Promise<void> {
      records.push({ userId, action, justification, expiresAt });
    },
    async hasActiveBypass(userId: string): Promise<boolean> {
      const now = new Date();
      return records.some((r) => r.userId === userId && r.expiresAt > now);
    },
  };
}
