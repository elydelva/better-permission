import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createRolePlugin } from "@better-permission/plugin-role";
import { createDelegationPlugin, createInMemoryDelegationStore } from "./index.js";

describe("createDelegationPlugin", () => {
  test("delegatee acts with delegator permissions", async () => {
    const store = createInMemoryDelegationStore();
    const expiresAt = new Date(Date.now() + 3600000);
    await store.add("delegatee", "user:delete", "delegator", expiresAt);

    const engine = betterPermission({
      actions: {
        "user:delete": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createDelegationPlugin({
          store,
          getDelegatorUser: (id) =>
            id === "delegator" ? { id, roles: ["admin"] } : { id, roles: [] },
        }),
        createRolePlugin({
          "user:delete": ["admin"],
        }),
      ],
    });

    const result = await engine.evaluate("user:delete", {
      user: { id: "delegatee", roles: ["user"] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("role");
  });

  test("without delegation, uses delegatee identity", async () => {
    const store = createInMemoryDelegationStore();

    const engine = betterPermission({
      actions: {
        "user:delete": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createDelegationPlugin({ store }),
        createRolePlugin({
          "user:delete": ["admin"],
        }),
      ],
    });

    const result = await engine.evaluate("user:delete", {
      user: { id: "delegatee", roles: ["user"] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });

  test("expired delegation is ignored", async () => {
    const store = createInMemoryDelegationStore();
    const expiresAt = new Date(Date.now() - 1000);
    await store.add("delegatee", "user:delete", "delegator", expiresAt);

    const engine = betterPermission({
      actions: {
        "user:delete": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createDelegationPlugin({ store }),
        createRolePlugin({
          "user:delete": ["admin"],
        }),
      ],
    });

    const result = await engine.evaluate("user:delete", {
      user: { id: "delegatee", roles: ["user"] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });
});
