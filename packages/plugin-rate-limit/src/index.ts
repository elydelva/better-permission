import type { PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, PermissionContext, RateLimitStore } from "@better-permission/types";
import { createInMemoryRateLimitStore } from "./createInMemoryRateLimitStore.js";

export { createInMemoryRateLimitStore } from "./createInMemoryRateLimitStore.js";

export interface RateLimitPluginOptions {
  store?: RateLimitStore;
  limit?: number;
  windowMs?: number;
  getKey?: (action: string, context: PermissionContext) => string;
}

/**
 * Rate limit plugin. Denies when over limit, records usage when under.
 */
export function createRateLimitPlugin(options: RateLimitPluginOptions = {}): PermissionPlugin {
  const store = options.store ?? createInMemoryRateLimitStore();
  const limit = options.limit ?? 100;
  const windowMs = options.windowMs ?? 60_000;
  const getKey = options.getKey ?? ((action, ctx) => `${ctx.user?.id ?? "anon"}:${action}`);

  return {
    name: "rateLimit",
    version: "1.0.0",

    evaluators: [
      {
        priority: 50,
        evaluate: async (
          action: string,
          context: PermissionContext
        ): Promise<EvaluationResult | null> => {
          const key = getKey(action, context);
          const allowed = await store.check(key, limit, windowMs);
          if (!allowed) {
            return {
              allowed: false,
              reason: "rate_limit",
              detail: { retryAfter: Math.ceil(windowMs / 1000) },
            };
          }
          await store.record(key);
          return null;
        },
      },
    ],
  };
}
