import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createInMemoryBreakglassStore } from "./createInMemoryBreakglassStore.js";
import { createBreakglassPlugin } from "./index.js";

describe("createBreakglassPlugin", () => {
  test("allows when super-admin with justification", async () => {
    const store = createInMemoryBreakglassStore();

    const engine = betterPermission({
      actions: {
        "admin:delete": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createBreakglassPlugin({
          isSuperAdmin: (ctx) => ctx.user?.roles?.includes("superadmin") ?? false,
          store,
        }),
      ],
    });

    const result = await engine.evaluate("admin:delete", {
      user: { id: "u1", roles: ["superadmin"] },
      breakglass: { justification: "Emergency fix" },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("breakglass");
    expect(result.detail?.justification).toBe("Emergency fix");
  });

  test("denies when not super-admin", async () => {
    const store = createInMemoryBreakglassStore();

    const engine = betterPermission({
      actions: {
        "admin:delete": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createBreakglassPlugin({
          isSuperAdmin: (ctx) => ctx.user?.roles?.includes("superadmin") ?? false,
          store,
        }),
      ],
    });

    const result = await engine.evaluate("admin:delete", {
      user: { id: "u1", roles: ["user"] },
      breakglass: { justification: "Trying to bypass" },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });

  test("returns null when no breakglass in context", async () => {
    const store = createInMemoryBreakglassStore();

    const engine = betterPermission({
      actions: {
        "admin:delete": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createBreakglassPlugin({
          isSuperAdmin: () => true,
          store,
        }),
      ],
    });

    const result = await engine.evaluate("admin:delete", {
      user: { id: "u1", roles: ["superadmin"] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });
});
