import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createFlaggingPlugin } from "./index.js";

describe("createFlaggingPlugin", () => {
  test("allows when flag is active", async () => {
    const engine = betterPermission({
      actions: {
        "beta:feature": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createFlaggingPlugin({
          evaluator: () => true,
          gates: { "beta:feature": "beta-feature" },
        }),
      ],
    });

    const result = await engine.evaluate("beta:feature", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });

  test("denies when flag is inactive", async () => {
    const engine = betterPermission({
      actions: {
        "beta:feature": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [
        createFlaggingPlugin({
          evaluator: () => false,
          gates: { "beta:feature": "beta-feature" },
        }),
      ],
    });

    const result = await engine.evaluate("beta:feature", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("flag");
    expect(result.detail).toEqual({ flagKey: "beta-feature" });
  });

  test("returns null for unregistered action", async () => {
    const engine = betterPermission({
      actions: {
        "other:action": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [
        createFlaggingPlugin({
          evaluator: () => false,
          gates: { "beta:feature": "beta-feature" },
        }),
      ],
    });

    const result = await engine.evaluate("other:action", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("core");
  });
});
