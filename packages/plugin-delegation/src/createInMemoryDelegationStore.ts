import type { DelegationStore } from "@better-permission/types";

interface DelegationEntry {
  delegatorId: string;
  expiresAt: Date;
}

export interface InMemoryDelegationStore extends DelegationStore {
  add(delegateeId: string, action: string, delegatorId: string, expiresAt: Date): Promise<void>;
}

/**
 * In-memory DelegationStore for development and testing.
 * Includes add() for setting up delegations in tests.
 */
export function createInMemoryDelegationStore(): InMemoryDelegationStore {
  const data = new Map<string, DelegationEntry>();

  function key(delegateeId: string, action: string): string {
    return `${delegateeId}:${action}`;
  }

  return {
    async getDelegation(
      delegateeId: string,
      action: string
    ): Promise<{ delegatorId: string; expiresAt: Date } | null> {
      const entry = data.get(key(delegateeId, action));
      if (!entry || entry.expiresAt < new Date()) return null;
      return entry;
    },
    async add(
      delegateeId: string,
      action: string,
      delegatorId: string,
      expiresAt: Date
    ): Promise<void> {
      data.set(key(delegateeId, action), { delegatorId, expiresAt });
    },
  };
}
