import { createNextHandler as createAgnosticNextHandler } from "@better-agnostic/handler-next";
import type { PermissionEngine } from "@better-permission/core";
import type { PermissionContext } from "@better-permission/types";
import type { NextRequest } from "next/server";

export interface CreateNextHandlerOptions {
  basePath?: string;
  /** Returns the permission context from the request (user, roles, etc.). Use cookies, headers, session. */
  getAuthContext?: (
    req: NextRequest
  ) => Promise<PermissionContext | null> | PermissionContext | null;
  /** If true, return 401 when getAuthContext returns null */
  requireAuth?: boolean;
}

export function createNextHandler(engine: PermissionEngine, options?: CreateNextHandlerOptions) {
  const getAuthContext = options?.getAuthContext;
  return createAgnosticNextHandler(engine, {
    basePath: options?.basePath,
    getAuthContext: getAuthContext
      ? async (req) => Promise.resolve(getAuthContext(req))
      : undefined,
    requireAuth: options?.requireAuth,
  });
}
