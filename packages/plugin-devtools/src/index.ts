import { parseBody, successResponse } from "@better-agnostic/handler";
import type { CoreRequest, CoreResponse, Route, RouteHandler } from "@better-agnostic/handler";
import type { PermissionEngine } from "@better-permission/core";
import type { PermissionContext } from "@better-permission/types";
import { z } from "zod";

const BASE = "/permissions/devtools";

const simulateSchema = z.object({
  context: z.record(z.string(), z.unknown()).optional(),
});

const explainSchema = z.object({
  action: z.string().min(1),
  context: z.record(z.string(), z.unknown()).optional(),
});

type HandlerCtx = {
  engine: PermissionEngine;
  req: CoreRequest;
};

const handleDevtoolsActions: RouteHandler<PermissionEngine> = async ({
  engine,
}: HandlerCtx): Promise<CoreResponse> => {
  const actions = engine.actions.list();
  return successResponse({ actions });
};

const handleSimulate: RouteHandler<PermissionEngine> = async ({
  engine,
  req,
}: HandlerCtx): Promise<CoreResponse> => {
  const parsed = parseBody(req, simulateSchema);
  const context = (parsed.context ?? {}) as PermissionContext;
  const mergedContext = {
    ...context,
    ...(req.auth ?? {}),
  };

  const actions = engine.actions.list();
  const results: Record<
    string,
    { allowed: boolean; reason?: string; detail?: Record<string, unknown> }
  > = {};
  for (const action of actions) {
    try {
      const result = await engine.evaluate(action, mergedContext);
      results[action] = result;
    } catch {
      results[action] = { allowed: false, reason: "error" };
    }
  }
  return successResponse(results);
};

const handleExplain: RouteHandler<PermissionEngine> = async ({
  engine,
  req,
}: HandlerCtx): Promise<CoreResponse> => {
  const parsed = parseBody(req, explainSchema);
  const { action, context } = parsed;
  const mergedContext = {
    ...(context ?? {}),
    ...(req.auth ?? {}),
  } as PermissionContext;

  const result = await engine.evaluate(action, mergedContext);
  return successResponse({ result });
};

const devtoolsRoutes: Route<PermissionEngine>[] = [
  { method: "GET", path: `${BASE}/actions`, handler: handleDevtoolsActions },
  { method: "POST", path: `${BASE}/simulate`, handler: handleSimulate },
  { method: "POST", path: `${BASE}/explain`, handler: handleExplain },
];

/**
 * Devtools plugin. Adds routes for exploring and simulating permissions.
 * - GET /permissions/devtools/actions - list actions
 * - POST /permissions/devtools/simulate - body { context }, returns Record<action, EvaluationResult>
 * - POST /permissions/devtools/explain - body { action, context }, returns { result }
 */
export function createDevtoolsPlugin() {
  return {
    name: "devtools",
    version: "1.0.0",
    routes: devtoolsRoutes,
  };
}
