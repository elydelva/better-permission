import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createRolePlugin } from "@better-permission/plugin-role";
import { createHierarchyPlugin, resolveRoles } from "./index.js";

describe("createHierarchyPlugin", () => {
  test("moderator inherits user permissions via hierarchy", async () => {
    const engine = betterPermission({
      actions: {
        "post:edit": () => ({ allowed: false }),
      },
      plugins: [
        createHierarchyPlugin({ admin: [], moderator: ["user"], user: [] }),
        createRolePlugin({ "post:edit": ["user"] }),
      ],
    });

    const result = await engine.evaluate("post:edit", {
      user: { id: "u1", roles: ["moderator"] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("role");
  });

  test("admin inherits all via empty array", async () => {
    const engine = betterPermission({
      actions: {
        "admin:action": () => ({ allowed: false }),
      },
      plugins: [
        createHierarchyPlugin({ admin: [], moderator: ["user"], user: [] }),
        createRolePlugin({ "admin:action": ["admin"] }),
      ],
    });

    const result = await engine.evaluate("admin:action", {
      user: { id: "u1", roles: ["admin"] },
    });

    expect(result.allowed).toBe(true);
  });
});

describe("resolveRoles", () => {
  test("expands roles correctly", () => {
    const expanded = resolveRoles(["moderator"], {
      admin: [],
      moderator: ["user"],
      user: [],
    });
    expect(expanded).toContain("moderator");
    expect(expanded).toContain("user");
    expect(expanded).toHaveLength(2);
  });
});
