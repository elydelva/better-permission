import type { PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";
import type { WhitelistStore } from "@better-permission/types";

export interface WhitelistPluginOptions {
  store: WhitelistStore;
  /** Actions that use whitelist. If empty, all actions are checked. */
  actions?: string[];
  /** Get userId from context (default: context.user?.id) */
  getUserId?: (context: PermissionContext) => string | null;
}

/**
 * Whitelist plugin. Highest priority evaluator (500) — if user is whitelisted for action, allows.
 * Requires a store (e.g. createInMemoryWhitelistStore from adapter-memory).
 */
export function createWhitelistPlugin(options: WhitelistPluginOptions): PermissionPlugin {
  const { store, actions: actionSet, getUserId = (ctx) => ctx.user?.id ?? null } = options;
  const actions = actionSet ? new Set(actionSet) : null;

  return {
    name: "whitelist",
    version: "1.0.0",

    evaluators: [
      {
        priority: 500,
        evaluate: async (
          action: string,
          context: PermissionContext
        ): Promise<EvaluationResult | null> => {
          if (actions != null && !actions.has(action)) return null;

          const userId = getUserId(context);
          if (!userId) return null;

          const allowed = await store.has(userId, action, context);
          if (!allowed) return null;

          return {
            allowed: true,
            reason: "whitelist",
            detail: { userId, action },
          };
        },
      },
    ],

    createServices: () => ({ whitelist: store }),
  };
}
