import type { PermissionEngine, PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";

/**
 * Dry-run plugin. Adds a service to evaluate all actions for a context without side effects.
 * Useful for debugging or showing a UI of what a user can do.
 */
export function createDryRunPlugin(): PermissionPlugin {
  return {
    name: "dryRun",
    version: "1.0.0",

    createServices: (engine: PermissionEngine) => ({
      dryRun: {
        async evaluateAll(context: PermissionContext): Promise<Record<string, EvaluationResult>> {
          const actions = engine.actions.list();
          const results: Record<string, EvaluationResult> = {};
          for (const action of actions) {
            try {
              results[action] = await engine.evaluate(action, context);
            } catch {
              results[action] = { allowed: false, reason: "error" };
            }
          }
          return results;
        },
      },
    }),
  };
}
