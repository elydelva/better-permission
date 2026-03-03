import type { PermissionPlugin } from "@better-permission/core";
import type { DelegationStore, PermissionContext } from "@better-permission/types";

export { createInMemoryDelegationStore } from "./createInMemoryDelegationStore.js";

export type GetUserIdFn = (ctx: PermissionContext) => string | null;

export type GetDelegatorUserFn = (
  delegatorId: string
) => Promise<PermissionContext["user"]> | PermissionContext["user"];

export interface CreateDelegationPluginOptions {
  store: DelegationStore;
  getUserId?: GetUserIdFn;
  /** Resolve delegator's user (roles, etc). If omitted, only user.id is swapped. */
  getDelegatorUser?: GetDelegatorUserFn;
}

function defaultGetUserId(ctx: PermissionContext): string | null {
  return ctx.user?.id ?? null;
}

/**
 * Delegation plugin. User A delegates to B; B acts with A's permissions.
 * Uses onBeforeEvaluate to swap context.user to delegator when delegation exists.
 */
export function createDelegationPlugin(options: CreateDelegationPluginOptions): PermissionPlugin {
  const { store, getUserId = defaultGetUserId, getDelegatorUser } = options;

  return {
    name: "delegation",
    version: "1.0.0",

    hooks: {
      onBeforeEvaluate: async (event) => {
        const delegateeId = getUserId(event.context);
        if (!delegateeId) return;

        const delegation = await store.getDelegation(delegateeId, event.action);
        if (!delegation || delegation.expiresAt < new Date()) return;

        const user = event.context.user;
        if (!user) return;

        if (getDelegatorUser) {
          const delegatorUser = await Promise.resolve(getDelegatorUser(delegation.delegatorId));
          event.context.user = delegatorUser ?? { ...user, id: delegation.delegatorId };
        } else {
          event.context.user = {
            ...user,
            id: delegation.delegatorId,
          };
        }
        (event.context as Record<string, unknown>).delegatedBy = delegateeId;
      },
    },
  };
}
