import { parseBody, successResponse } from "@better-agnostic/handler";
import type { CoreRequest, CoreResponse, RouteHandler } from "@better-agnostic/handler";
import { z } from "zod";
import type { PermissionEngine } from "./engine.js";

const evaluateSchema = z.object({
  action: z.string().min(1),
  context: z.record(z.string(), z.unknown()).optional(),
});

type HandlerCtx = {
  engine: PermissionEngine;
  req: CoreRequest;
};

export const handleActionsList: RouteHandler<PermissionEngine> = async ({
  engine,
}: HandlerCtx): Promise<CoreResponse> => {
  const actions = engine.actions.list();
  return successResponse({ actions });
};

export const handleEvaluate: RouteHandler<PermissionEngine> = async ({
  engine,
  req,
}: HandlerCtx): Promise<CoreResponse> => {
  const parsed = parseBody(req, evaluateSchema);
  const { action, context } = parsed;

  const mergedContext = {
    ...(context ?? {}),
    ...(req.auth ?? {}),
  };

  const result = await engine.evaluate(action, mergedContext);
  return successResponse(result);
};
