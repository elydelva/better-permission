import type { PermissionContext } from "@better-permission/types";

/**
 * Create a partial context for testing. Merges with defaults.
 */
export function mockContext(partial: Partial<PermissionContext>): PermissionContext {
  return {
    user: undefined,
    ...partial,
  };
}

/**
 * Assert that an action is allowed. Throws with a clear message if denied.
 */
export async function expectAllowed(
  evaluate: (
    action: string,
    ctx: PermissionContext
  ) => Promise<{ allowed: boolean; reason?: string }>,
  action: string,
  context: PermissionContext
): Promise<void> {
  const result = await evaluate(action, context);
  if (!result.allowed) {
    throw new Error(
      `Expected action "${action}" to be allowed but got denied. Reason: ${result.reason ?? "unknown"}`
    );
  }
}

/**
 * Assert that an action is denied. Throws with a clear message if allowed.
 */
export async function expectDenied(
  evaluate: (
    action: string,
    ctx: PermissionContext
  ) => Promise<{ allowed: boolean; reason?: string }>,
  action: string,
  context: PermissionContext
): Promise<void> {
  const result = await evaluate(action, context);
  if (result.allowed) {
    throw new Error(
      `Expected action "${action}" to be denied but got allowed. Reason: ${result.reason ?? "unknown"}`
    );
  }
}
