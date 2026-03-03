export { dispatch } from "@better-agnostic/handler";
export type { DispatchableEngine } from "@better-agnostic/handler";
export { betterPermission } from "./factory.js";
export { PermissionEngine } from "./engine.js";
export type { PermissionConfig } from "./engine.js";
export { ActionRegistry } from "./actions.js";
export type { PermissionPlugin, PermissionEvaluator, PermissionEngineHooks } from "./plugin.js";
export { buildRoutes } from "./routes.js";

export type {
  PermissionContext,
  EvaluationResult,
  ActionCondition,
  ActionDefinition,
} from "@better-permission/types";
