import { describe, expect, test } from "bun:test";
import { ActionNotFoundError } from "@better-permission/errors";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";
import { PermissionEngine } from "./engine.js";

describe("PermissionEngine", () => {
  test("evaluate returns allowed when condition returns allowed true", async () => {
    const engine = new PermissionEngine({
      actions: {
        "user:delete": (ctx: PermissionContext): EvaluationResult => ({
          allowed: ctx.user?.roles?.includes("admin") ?? false,
          reason: ctx.user?.roles?.includes("admin") ? "admin" : "forbidden",
        }),
      },
    });

    const result = await engine.evaluate("user:delete", {
      user: { id: "u1", roles: ["admin"] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("admin");
  });

  test("evaluate returns denied when condition returns allowed false", async () => {
    const engine = new PermissionEngine({
      actions: {
        "user:delete": (ctx: PermissionContext): EvaluationResult => ({
          allowed: ctx.user?.roles?.includes("admin") ?? false,
          reason: "forbidden",
        }),
      },
    });

    const result = await engine.evaluate("user:delete", {
      user: { id: "u1", roles: ["member"] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("forbidden");
  });

  test("evaluate throws ActionNotFoundError when action not registered", async () => {
    const engine = new PermissionEngine({ actions: {} });

    await expect(engine.evaluate("unknown:action", {})).rejects.toThrow(ActionNotFoundError);
  });

  test("addAction adds action after construction", async () => {
    const engine = new PermissionEngine({ actions: {} });

    engine.addAction("custom:action", () => ({ allowed: true, reason: "custom" }));

    const result = await engine.evaluate("custom:action", {});
    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("custom");
  });

  test("actions.list returns registered actions", () => {
    const engine = new PermissionEngine({
      actions: {
        "a:1": () => ({ allowed: false }),
        "b:2": () => ({ allowed: false }),
      },
    });

    const list = engine.actions.list();
    expect(list).toContain("a:1");
    expect(list).toContain("b:2");
    expect(list).toHaveLength(2);
  });

  test("evaluate supports async condition", async () => {
    const engine = new PermissionEngine({
      actions: {
        "async:action": async () => {
          await Promise.resolve();
          return { allowed: true, reason: "async" };
        },
      },
    });

    const result = await engine.evaluate("async:action", {});
    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("async");
  });
});
