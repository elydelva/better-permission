import { BaseError } from "@better-agnostic/errors";

export abstract class PermissionError extends BaseError {}

export class ActionNotFoundError extends PermissionError {
  readonly code = "ACTION_NOT_FOUND";
  readonly statusCode = 404;

  constructor(action: string) {
    super(`Action not found: ${action}`, {
      expose: true,
      metadata: { action },
    });
  }
}

export class PermissionDeniedError extends PermissionError {
  readonly code = "FORBIDDEN";
  readonly statusCode = 403;

  constructor(action: string, reason?: string) {
    super(`Permission denied: ${action}${reason ? ` (${reason})` : ""}`, {
      expose: true,
      metadata: { action, reason },
    });
  }
}

export class PermissionValidationError extends PermissionError {
  readonly code = "VALIDATION_ERROR";
  readonly statusCode = 400;

  constructor(message: string, metadata?: Record<string, unknown>) {
    super(message, {
      expose: true,
      metadata: metadata ?? {},
    });
  }
}

export function isPermissionError(err: unknown): err is PermissionError {
  return err instanceof PermissionError;
}
