import type { PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";

/**
 * Resolver returns the owner ID of the resource for the given context.
 */
export type OwnershipResolver = (
  context: PermissionContext
) => string | null | Promise<string | null>;

export interface OwnershipRule {
  action: string;
  resolver: OwnershipResolver;
}

/**
 * Ownership plugin. Allows action only if context.user.id matches the resolved owner.
 */
export function createOwnershipPlugin(rules: OwnershipRule[]): PermissionPlugin {
  const map = new Map<string, OwnershipResolver>();
  for (const { action, resolver } of rules) {
    map.set(action, resolver);
  }

  return {
    name: "ownership",
    version: "1.0.0",

    evaluators: [
      {
        priority: 150,
        evaluate: async (
          action: string,
          context: PermissionContext
        ): Promise<EvaluationResult | null> => {
          const resolver = map.get(action);
          if (!resolver) return null;

          const ownerId = await Promise.resolve(resolver(context));
          if (ownerId == null) return null;

          const userId = context.user?.id;
          if (userId == null) return null;

          if (userId !== ownerId) return null;

          return {
            allowed: true,
            reason: "ownership",
            detail: { ownerId },
          };
        },
      },
    ],
  };
}
