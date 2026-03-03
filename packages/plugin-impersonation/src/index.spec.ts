import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createRolePlugin } from "@better-permission/plugin-role";
import { createImpersonationPlugin } from "./index.js";

describe("createImpersonationPlugin", () => {
  test("allows when realUser is admin", async () => {
    const engine = betterPermission({
      actions: {
        "user:read": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [
        createImpersonationPlugin({
          allowImpersonation: (ctx) => ctx.user?.roles?.includes("admin") ?? false,
        }),
        createRolePlugin({ "user:read": ["user"] }),
      ],
    });

    const result = await engine.evaluate("user:read", {
      user: { id: "target", roles: ["user"] },
      impersonatedBy: "admin-id",
      realUser: { id: "admin-id", roles: ["admin"] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("role");
  });

  test("denies when realUser is not admin", async () => {
    const engine = betterPermission({
      actions: {
        "user:read": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [
        createImpersonationPlugin({
          allowImpersonation: (ctx) => ctx.user?.roles?.includes("admin") ?? false,
        }),
      ],
    });

    const result = await engine.evaluate("user:read", {
      user: { id: "target", roles: ["user"] },
      impersonatedBy: "attacker-id",
      realUser: { id: "attacker-id", roles: ["user"] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("impersonation");
  });

  test("returns null when no impersonation", async () => {
    const engine = betterPermission({
      actions: {
        "user:read": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [
        createImpersonationPlugin({
          allowImpersonation: () => false,
        }),
      ],
    });

    const result = await engine.evaluate("user:read", {
      user: { id: "u1", roles: ["user"] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("core");
  });

  test("denies when impersonatedBy set but realUser missing", async () => {
    const engine = betterPermission({
      actions: {
        "user:read": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [
        createImpersonationPlugin({
          allowImpersonation: () => true,
        }),
      ],
    });

    const result = await engine.evaluate("user:read", {
      user: { id: "target", roles: ["user"] },
      impersonatedBy: "admin-id",
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("impersonation");
  });
});
