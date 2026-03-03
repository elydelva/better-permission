import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import type { PermissionContext } from "@better-permission/types";
import { createGroupPlugin } from "./index.js";

describe("createGroupPlugin", () => {
  test("allows when user has one of required groups", async () => {
    const engine = betterPermission({
      actions: {
        "team:edit": () => ({ allowed: false }),
      },
      plugins: [
        createGroupPlugin({
          rules: { "team:edit": ["team-a", "team-b"] },
        }),
      ],
    });

    const result = await engine.evaluate("team:edit", {
      user: { id: "u1", groups: ["team-a"] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("group");
  });

  test("denies when user has no required group", async () => {
    const engine = betterPermission({
      actions: {
        "team:edit": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createGroupPlugin({
          rules: { "team:edit": ["team-a", "team-b"] },
        }),
      ],
    });

    const result = await engine.evaluate("team:edit", {
      user: { id: "u1", groups: ["team-c"] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });

  test("returns null for unregistered action", async () => {
    const engine = betterPermission({
      actions: {
        "other:action": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [
        createGroupPlugin({
          rules: { "team:edit": ["team-a"] },
        }),
      ],
    });

    const result = await engine.evaluate("other:action", {
      user: { id: "u1", groups: [] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("core");
  });

  test("uses getGroups when provided", async () => {
    const engine = betterPermission({
      actions: {
        "team:edit": () => ({ allowed: false }),
      },
      plugins: [
        createGroupPlugin({
          rules: { "team:edit": ["custom-group"] },
          getGroups: (ctx) => (ctx as { customGroups?: string[] }).customGroups ?? [],
        }),
      ],
    });

    const result = await engine.evaluate("team:edit", {
      user: { id: "u1" },
      customGroups: ["custom-group"],
    } as PermissionContext);

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("group");
  });
});
