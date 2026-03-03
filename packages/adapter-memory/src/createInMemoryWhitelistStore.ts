import type { WhitelistStore } from "@better-permission/types";

export function createInMemoryWhitelistStore(): WhitelistStore {
  const set = new Set<string>();

  function key(userId: string, action: string): string {
    return `${userId}:${action}`;
  }

  return {
    async has(userId: string, action: string): Promise<boolean> {
      return set.has(key(userId, action));
    },
    async add(userId: string, action: string): Promise<void> {
      set.add(key(userId, action));
    },
    async remove(userId: string, action: string): Promise<void> {
      set.delete(key(userId, action));
    },
    async list(userId?: string): Promise<Array<{ userId: string; action: string }>> {
      const out: Array<{ userId: string; action: string }> = [];
      for (const k of set) {
        const [u, a] = k.split(":");
        if (u != null && a != null && (userId == null || u === userId)) {
          out.push({ userId: u, action: a });
        }
      }
      return out;
    },
  };
}
