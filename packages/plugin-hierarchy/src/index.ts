import type { PermissionPlugin } from "@better-permission/core";
import type { PermissionContext } from "@better-permission/types";

/**
 * Resolve effective roles including inherited ones.
 * hierarchy: { admin: [], moderator: ["user"], user: [] } means moderator inherits user.
 */
export function resolveRoles(userRoles: string[], hierarchy: Record<string, string[]>): string[] {
  const result = new Set<string>(userRoles);
  for (const role of userRoles) {
    const inherited = hierarchy[role];
    if (inherited) {
      for (const r of inherited) {
        result.add(r);
      }
    }
  }
  return Array.from(result);
}

/**
 * Hierarchy plugin. Expands context.user.roles with inherited roles via onBeforeEvaluate.
 * Must be used before plugin-role so role checks see the expanded roles.
 */
export function createHierarchyPlugin(hierarchy: Record<string, string[]>): PermissionPlugin {
  return {
    name: "hierarchy",
    version: "1.0.0",

    hooks: {
      onBeforeEvaluate: (event) => {
        const user = event.context.user;
        const roles = user?.roles;
        if (user && roles && roles.length > 0) {
          const expanded = resolveRoles(roles, hierarchy);
          event.context.user = { ...user, roles: expanded };
        }
      },
    },
  };
}
