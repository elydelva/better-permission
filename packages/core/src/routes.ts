import type { Route } from "@better-agnostic/handler";
import type { PermissionEngine } from "./engine.js";
import { handleActionsList, handleEvaluate } from "./handlers.js";
import type { PermissionPlugin } from "./plugin.js";

const BASE = "/permissions";

const coreRoutes: Route<PermissionEngine>[] = [
  { method: "GET", path: `${BASE}/actions`, handler: handleActionsList },
  { method: "POST", path: `${BASE}/evaluate`, handler: handleEvaluate },
];

export function buildRoutes(plugins?: PermissionPlugin[]): Route<PermissionEngine>[] {
  const pluginRoutes = plugins?.flatMap((p) => p.routes ?? []) ?? [];
  return [...coreRoutes, ...pluginRoutes];
}
