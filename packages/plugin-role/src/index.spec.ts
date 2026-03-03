import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createRolePlugin } from "./index.js";

describe("createRolePlugin", () => {
  test("allows when user has required role", async () => {
    const engine = betterPermission({
      actions: {
        "user:delete": () => ({ allowed: false, reason: "fallback" }),
      },
      plugins: [
        createRolePlugin({
          "user:delete": ["admin"],
        }),
      ],
    });

    const result = await engine.evaluate("user:delete", {
      user: { id: "u1", roles: ["admin"] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("role");
  });

  test("denies when user lacks required role", async () => {
    const engine = betterPermission({
      actions: {
        "user:delete": () => ({ allowed: false, reason: "fallback" }),
      },
      plugins: [
        createRolePlugin({
          "user:delete": ["admin"],
        }),
      ],
    });

    const result = await engine.evaluate("user:delete", {
      user: { id: "u1", roles: ["member"] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("fallback");
  });

  test("allows when user has one of multiple roles", async () => {
    const engine = betterPermission({
      actions: {
        "user:edit": () => ({ allowed: false }),
      },
      plugins: [
        createRolePlugin({
          "user:edit": ["admin", "moderator"],
        }),
      ],
    });

    const result = await engine.evaluate("user:edit", {
      user: { id: "u1", roles: ["moderator"] },
    });

    expect(result.allowed).toBe(true);
  });

  test("returns null for unregistered action (falls through to core)", async () => {
    const engine = betterPermission({
      actions: {
        "other:action": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [createRolePlugin({ "user:delete": ["admin"] })],
    });

    const result = await engine.evaluate("other:action", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("core");
  });
});
