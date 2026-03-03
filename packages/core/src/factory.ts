import type { EvaluationResult, PermissionContext } from "@better-permission/types";
import { PermissionEngine } from "./engine.js";
import type { PermissionConfig } from "./engine.js";

export function betterPermission(config: PermissionConfig): PermissionEngine {
  return new PermissionEngine(config);
}
