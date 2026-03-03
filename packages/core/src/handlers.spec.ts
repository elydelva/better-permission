import { describe, expect, test } from "bun:test";
import { ActionNotFoundError } from "@better-permission/errors";
import type { PermissionContext } from "@better-permission/types";
import { PermissionEngine } from "./engine.js";
import { handleActionsList, handleEvaluate } from "./handlers.js";

function createMockReq(overrides: Record<string, unknown> = {}) {
  return {
    method: "POST",
    path: "/permissions/evaluate",
    params: {},
    query: {},
    body: { action: "user:delete", context: {} },
    auth: undefined,
    ...overrides,
  };
}

describe("handleActionsList", () => {
  test("returns actions list from engine", async () => {
    const engine = new PermissionEngine({
      actions: {
        "user:delete": () => ({ allowed: false }),
        "user:read": () => ({ allowed: true }),
      },
    });

    const res = await handleActionsList({
      engine,
      req: createMockReq(),
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("actions");
    expect((res.body as { actions: string[] }).actions).toContain("user:delete");
    expect((res.body as { actions: string[] }).actions).toContain("user:read");
  });
});

describe("handleEvaluate", () => {
  test("returns allowed when engine allows", async () => {
    const engine = new PermissionEngine({
      actions: {
        "user:delete": (ctx: PermissionContext) => ({
          allowed: ctx.user?.roles?.includes("admin") ?? false,
          reason: "admin",
        }),
      },
    });

    const res = await handleEvaluate({
      engine,
      req: createMockReq({
        body: { action: "user:delete", context: { user: { id: "u1", roles: ["admin"] } } },
        auth: { user: { id: "u1", roles: ["admin"] } },
      }),
    });

    expect(res.status).toBe(200);
    expect((res.body as { allowed: boolean }).allowed).toBe(true);
    expect((res.body as { reason: string }).reason).toBe("admin");
  });

  test("merges body context with auth", async () => {
    const engine = new PermissionEngine({
      actions: {
        "user:delete": (ctx: PermissionContext) => ({
          allowed: (ctx.user?.roles as string[])?.includes("admin") ?? false,
          reason: "admin",
        }),
      },
    });

    const res = await handleEvaluate({
      engine,
      req: createMockReq({
        body: { action: "user:delete", context: {} },
        auth: { user: { id: "u1", roles: ["admin"] } },
      }),
    });

    expect(res.status).toBe(200);
    expect((res.body as { allowed: boolean }).allowed).toBe(true);
  });

  test("throws when action not found", async () => {
    const engine = new PermissionEngine({ actions: {} });

    await expect(
      handleEvaluate({
        engine,
        req: createMockReq({ body: { action: "unknown:action", context: {} } }),
      })
    ).rejects.toThrow(ActionNotFoundError);
  });

  test("throws when body is invalid", async () => {
    const engine = new PermissionEngine({
      actions: { "user:delete": () => ({ allowed: false }) },
    });

    await expect(
      handleEvaluate({
        engine,
        req: createMockReq({ body: {} }),
      })
    ).rejects.toThrow();
  });
});
