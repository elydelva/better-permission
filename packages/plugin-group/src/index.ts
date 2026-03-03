import type { PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";

export type GetGroupsFn = (ctx: PermissionContext) => string[] | Promise<string[]>;

export interface CreateGroupPluginOptions {
  rules: Record<string, string[]>;
  getGroups?: GetGroupsFn;
}

const defaultGetGroups: GetGroupsFn = (ctx) => ctx.user?.groups ?? [];

/**
 * Group plugin. Allows action when user is in at least one of the required groups.
 * rules: action -> groupIds required (user must have at least one).
 */
export function createGroupPlugin(options: CreateGroupPluginOptions): PermissionPlugin {
  const { rules, getGroups = defaultGetGroups } = options;

  const map = new Map<string, Set<string>>();
  for (const [action, groupIds] of Object.entries(rules)) {
    map.set(action, new Set(groupIds));
  }

  return {
    name: "group",
    version: "1.0.0",

    evaluators: [
      {
        priority: 110,
        evaluate: async (
          action: string,
          context: PermissionContext
        ): Promise<EvaluationResult | null> => {
          const required = map.get(action);
          if (!required || required.size === 0) return null;

          const userGroups = await Promise.resolve(getGroups(context));
          const hasMatch = userGroups.some((g) => required.has(g));
          if (hasMatch) {
            return {
              allowed: true,
              reason: "group",
              detail: { groups: userGroups.filter((g) => required.has(g)) },
            };
          }
          return null;
        },
      },
    ],
  };
}
