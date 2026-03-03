import type { PermissionPlugin } from "@better-permission/core";
import type {
  BreakglassStore,
  EvaluationResult,
  PermissionContext,
} from "@better-permission/types";

export { createInMemoryBreakglassStore } from "./createInMemoryBreakglassStore.js";

export interface BreakglassContext {
  justification: string;
}

export type IsSuperAdminFn = (ctx: PermissionContext) => boolean;

export interface CreateBreakglassPluginOptions {
  isSuperAdmin: IsSuperAdminFn;
  store: BreakglassStore;
  ttlMs?: number;
}

const DEFAULT_TTL_MS = 3600_000;

/**
 * Breakglass plugin. Super-admin can bypass with justification and audit.
 * context.breakglass.justification must be set when invoking bypass.
 */
export function createBreakglassPlugin(options: CreateBreakglassPluginOptions): PermissionPlugin {
  const { isSuperAdmin, store, ttlMs = DEFAULT_TTL_MS } = options;

  return {
    name: "breakglass",
    version: "1.0.0",

    evaluators: [
      {
        priority: 1000,
        evaluate: async (
          action: string,
          context: PermissionContext
        ): Promise<EvaluationResult | null> => {
          const breakglass = context.breakglass as BreakglassContext | undefined;
          const justification = breakglass?.justification;
          if (!justification || typeof justification !== "string") return null;

          if (!isSuperAdmin(context)) return null;

          const userId = context.user?.id;
          if (!userId) return null;

          const storeWithCheck = store as BreakglassStore & {
            hasActiveBypass?: (userId: string) => Promise<boolean>;
          };
          if (storeWithCheck.hasActiveBypass) {
            const hasActive = await storeWithCheck.hasActiveBypass(userId);
            if (hasActive) {
              return {
                allowed: false,
                reason: "breakglass",
                detail: { message: "Active bypass already in use" },
              };
            }
          }

          const expiresAt = new Date(Date.now() + ttlMs);
          await store.record(userId, action, justification, expiresAt);

          return {
            allowed: true,
            reason: "breakglass",
            detail: { justification },
          };
        },
      },
    ],
  };
}
