import { createHonoHandler as createAgnosticHonoHandler } from "@better-agnostic/handler-hono";
import type { PermissionEngine } from "@better-permission/core";
import type { PermissionContext } from "@better-permission/types";
import type { Context } from "hono";

export interface CreateHonoHandlerOptions {
  basePath?: string;
  /** Returns the permission context from the request (user, roles, etc.). Use session, JWT, etc. */
  getAuthContext?: (c: Context) => Promise<PermissionContext | null> | PermissionContext | null;
  /** If true, return 401 when getAuthContext returns null */
  requireAuth?: boolean;
}

export function createHonoHandler(engine: PermissionEngine, options?: CreateHonoHandlerOptions) {
  const getAuthContext = options?.getAuthContext;
  return createAgnosticHonoHandler(engine, {
    basePath: options?.basePath,
    getAuthContext: getAuthContext ? async (c) => Promise.resolve(getAuthContext(c)) : undefined,
    requireAuth: options?.requireAuth,
  });
}
