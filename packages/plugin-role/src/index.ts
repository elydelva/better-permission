import type { PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";

/**
 * Role plugin. Evaluator (priority 100) — if action is in roleMap and user has required role, allows.
 * Config: record of action -> roles (user needs at least one)
 */
export function createRolePlugin(roleMap: Record<string, string[]>): PermissionPlugin {
  const map = new Map<string, Set<string>>();
  for (const [action, roles] of Object.entries(roleMap)) {
    map.set(action, new Set(roles));
  }

  return {
    name: "role",
    version: "1.0.0",

    evaluators: [
      {
        priority: 100,
        evaluate: (action: string, context: PermissionContext): EvaluationResult | null => {
          const roles = map.get(action);
          if (!roles || roles.size === 0) return null;

          const userRoles = context.user?.roles ?? [];
          const hasRole = userRoles.some((r) => roles.has(r));
          if (!hasRole) return null;

          return {
            allowed: true,
            reason: "role",
            detail: { roles: Array.from(roles) },
          };
        },
      },
    ],
  };
}
