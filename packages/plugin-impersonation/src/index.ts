import type { PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";

export type AllowImpersonationFn = (
  realUserContext: PermissionContext
) => boolean | Promise<boolean>;

export interface CreateImpersonationPluginOptions {
  allowImpersonation: AllowImpersonationFn;
}

/**
 * Impersonation plugin. Validates that only authorized users can impersonate.
 * When context.impersonatedBy is set, context.realUser must be the actual caller.
 * Handler convention: set user = target, impersonatedBy = adminId, realUser = actual caller context.
 */
export function createImpersonationPlugin(
  options: CreateImpersonationPluginOptions
): PermissionPlugin {
  const { allowImpersonation } = options;

  return {
    name: "impersonation",
    version: "1.0.0",

    evaluators: [
      {
        priority: 1000,
        evaluate: async (
          _action: string,
          context: PermissionContext
        ): Promise<EvaluationResult | null> => {
          const impersonatedBy = context.impersonatedBy as string | undefined;
          if (!impersonatedBy) return null;

          const realUser = context.realUser as PermissionContext["user"] | undefined;
          if (!realUser) {
            return {
              allowed: false,
              reason: "impersonation",
              detail: { message: "realUser required when impersonatedBy is set" },
            };
          }

          const realContext: PermissionContext = {
            ...context,
            user: realUser,
          };
          const allowed = await Promise.resolve(allowImpersonation(realContext));
          if (!allowed) {
            return {
              allowed: false,
              reason: "impersonation",
              detail: { message: "Caller not authorized to impersonate" },
            };
          }
          return null;
        },
      },
    ],
  };
}
