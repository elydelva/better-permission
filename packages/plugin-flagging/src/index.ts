import type { PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, FlagEvaluator, PermissionContext } from "@better-permission/types";

export interface CreateFlaggingPluginOptions {
  evaluator: FlagEvaluator<PermissionContext>;
  gates: Record<string, string>;
}

/**
 * Flagging plugin. Allows action only if the flag is active.
 * gates: action -> flagKey.
 */
export function createFlaggingPlugin(options: CreateFlaggingPluginOptions): PermissionPlugin {
  const { evaluator, gates } = options;
  const map = new Map<string, string>(Object.entries(gates));

  return {
    name: "flagging",
    version: "1.0.0",

    evaluators: [
      {
        priority: 200,
        evaluate: async (
          action: string,
          context: PermissionContext
        ): Promise<EvaluationResult | null> => {
          const flagKey = map.get(action);
          if (!flagKey) return null;

          const active = await Promise.resolve(evaluator(flagKey, context));
          if (!active) {
            return {
              allowed: false,
              reason: "flag",
              detail: { flagKey },
            };
          }
          return null;
        },
      },
    ],
  };
}
