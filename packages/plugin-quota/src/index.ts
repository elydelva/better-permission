import type { PermissionPlugin } from "@better-permission/core";
import type { PermissionContext, QuotaStore } from "@better-permission/types";

export { createInMemoryQuotaStore } from "./createInMemoryQuotaStore.js";

export interface QuotaRule {
  action: string;
  max: number;
  period: "day" | "month" | "year";
}

export type GetUserIdFn = (ctx: PermissionContext) => string | null;

export interface CreateQuotaPluginOptions {
  store: QuotaStore;
  rules: QuotaRule[];
  getUserId?: GetUserIdFn;
}

function defaultGetUserId(ctx: PermissionContext): string | null {
  return ctx.user?.id ?? null;
}

function getPeriodKey(period: QuotaRule["period"]): string {
  const d = new Date();
  switch (period) {
    case "day":
      return d.toISOString().slice(0, 10);
    case "month":
      return d.toISOString().slice(0, 7);
    case "year":
      return d.toISOString().slice(0, 4);
    default:
      return d.toISOString().slice(0, 10);
  }
}

/**
 * Quota plugin. Denies when usage exceeds max for the period.
 * Does NOT increment usage - caller must call store.increment() after performing the action.
 */
export function createQuotaPlugin(options: CreateQuotaPluginOptions): PermissionPlugin {
  const { store, rules, getUserId = defaultGetUserId } = options;

  const map = new Map<string, QuotaRule>();
  for (const rule of rules) {
    map.set(rule.action, rule);
  }

  return {
    name: "quota",
    version: "1.0.0",

    evaluators: [
      {
        priority: 120,
        evaluate: async (action: string, context: PermissionContext) => {
          const rule = map.get(action);
          if (!rule) return null;

          const userId = getUserId(context);
          if (!userId) return null;

          const periodKey = getPeriodKey(rule.period);
          const used = await store.getUsage(userId, action, periodKey);
          if (used >= rule.max) {
            return {
              allowed: false,
              reason: "quota",
              detail: { used, max: rule.max },
            };
          }
          return null;
        },
      },
    ],
  };
}
