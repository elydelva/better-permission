import { createExpressHandler as createAgnosticExpressHandler } from "@better-agnostic/handler-express";
import type { PermissionEngine } from "@better-permission/core";
import type { PermissionContext } from "@better-permission/types";
import type { Request, RequestHandler } from "express";

export interface CreateExpressHandlerOptions {
  basePath?: string;
  /** Returns the permission context from the request (user, roles, etc.). Use session, JWT, etc. */
  getAuthContext?: (req: Request) => Promise<PermissionContext | null> | PermissionContext | null;
  /** If true, return 401 when getAuthContext returns null */
  requireAuth?: boolean;
}

export function createExpressHandler(
  engine: PermissionEngine,
  options?: CreateExpressHandlerOptions
): RequestHandler {
  const getAuthContext = options?.getAuthContext;
  return createAgnosticExpressHandler(engine, {
    basePath: options?.basePath,
    getAuthContext: getAuthContext
      ? async (req) => Promise.resolve(getAuthContext(req))
      : undefined,
    requireAuth: options?.requireAuth,
  });
}
