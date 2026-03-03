import type { PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";

export interface AuditEntry {
  action: string;
  context: PermissionContext;
  result: EvaluationResult;
  timestamp: Date;
}

export interface AuditStore {
  append(entry: AuditEntry): Promise<void>;
}

/**
 * Audit plugin. Wraps onAfterEvaluate to log each evaluation to the store.
 */
export function createAuditPlugin(store: AuditStore): PermissionPlugin {
  return {
    name: "audit",
    version: "1.0.0",

    hooks: {
      onAfterEvaluate: async (event) => {
        await store.append({
          action: event.action,
          context: event.context,
          result: event.result,
          timestamp: new Date(),
        });
      },
    },

    createServices: () => ({ audit: store }),
  };
}

export function createInMemoryAuditStore(): AuditStore {
  const entries: AuditEntry[] = [];
  return {
    async append(entry) {
      entries.push(entry);
    },
  };
}
