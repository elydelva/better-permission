import type { Route } from "@better-agnostic/handler";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";
import type { PermissionEngine } from "./engine.js";

/** Evaluator runs before core condition. Return result to short-circuit, null to continue. */
export interface PermissionEvaluator {
  priority: number;
  evaluate: (
    action: string,
    context: PermissionContext
  ) => Promise<EvaluationResult | null> | EvaluationResult | null;
}

/** Hook points for plugins */
export interface PermissionEngineHooks {
  onBeforeEvaluate?: (event: {
    action: string;
    context: PermissionContext;
  }) => void | Promise<void>;
  onAfterEvaluate?: (event: {
    action: string;
    context: PermissionContext;
    result: EvaluationResult;
  }) => void | Promise<void>;
  [key: string]: unknown;
}

export interface PermissionPlugin {
  name: string;
  version?: string;
  routes?: Route<PermissionEngine>[];
  hooks?: Partial<PermissionEngineHooks>;
  evaluators?: PermissionEvaluator[];
  createServices?: (engine: PermissionEngine) => Record<string, unknown>;
  init?(engine: PermissionEngine): Promise<void> | void;
}
