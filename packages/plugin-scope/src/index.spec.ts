import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createScopePlugin } from "./index.js";

describe("createScopePlugin", () => {
  test("allows when user has role in scope", async () => {
    const engine = betterPermission({
      actions: {
        "org:admin": () => ({ allowed: false }),
      },
      plugins: [createScopePlugin([{ action: "org:admin", scope: "org-a", roles: ["admin"] }])],
    });

    const result = await engine.evaluate("org:admin", {
      user: { id: "u1", roles: ["admin"] },
      scope: "org-a",
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("scope");
  });

  test("denies when scope mismatch", async () => {
    const engine = betterPermission({
      actions: {
        "org:admin": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [createScopePlugin([{ action: "org:admin", scope: "org-a", roles: ["admin"] }])],
    });

    const result = await engine.evaluate("org:admin", {
      user: { id: "u1", roles: ["admin"] },
      scope: "org-b",
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });

  test("returns null when no scope in context", async () => {
    const engine = betterPermission({
      actions: {
        "org:admin": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [createScopePlugin([{ action: "org:admin", scope: "org-a", roles: ["admin"] }])],
    });

    const result = await engine.evaluate("org:admin", {
      user: { id: "u1", roles: ["admin"] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("core");
  });
});
