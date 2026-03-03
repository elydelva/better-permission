import type { PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";

export interface ScopeRule {
  action: string;
  scope: string;
  roles: string[];
}

/**
 * Scope plugin. Permissions evaluated within a scope (org, tenant).
 * If context.scope matches and user has required role, allows.
 */
export function createScopePlugin(rules: ScopeRule[]): PermissionPlugin {
  const map = new Map<string, Map<string, Set<string>>>();
  for (const { action, scope, roles } of rules) {
    let scopeMap = map.get(action);
    if (!scopeMap) {
      scopeMap = new Map();
      map.set(action, scopeMap);
    }
    scopeMap.set(scope, new Set(roles));
  }

  return {
    name: "scope",
    version: "1.0.0",

    evaluators: [
      {
        priority: 90,
        evaluate: (action: string, context: PermissionContext): EvaluationResult | null => {
          const scope = context.scope;
          if (scope == null || scope === "") return null;

          const scopeMap = map.get(action);
          if (!scopeMap) return null;

          const roles = scopeMap.get(scope);
          if (!roles || roles.size === 0) return null;

          const userRoles = context.user?.roles ?? [];
          const hasRole = userRoles.some((r) => roles.has(r));
          if (!hasRole) return null;

          return {
            allowed: true,
            reason: "scope",
            detail: { scope, roles: Array.from(roles) },
          };
        },
      },
    ],
  };
}
