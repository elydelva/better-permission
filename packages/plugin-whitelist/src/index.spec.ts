import { describe, expect, test } from "bun:test";
import { createInMemoryWhitelistStore } from "@better-permission/adapter-memory";
import { betterPermission } from "@better-permission/core";
import { createWhitelistPlugin } from "./index.js";

describe("createWhitelistPlugin", () => {
  test("allows when user is whitelisted for action", async () => {
    const store = createInMemoryWhitelistStore();
    await store.add("u1", "user:delete");

    const engine = betterPermission({
      actions: {
        "user:delete": () => ({ allowed: false }),
      },
      plugins: [createWhitelistPlugin({ store })],
    });

    const result = await engine.evaluate("user:delete", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("whitelist");
  });

  test("denies when user is not whitelisted", async () => {
    const store = createInMemoryWhitelistStore();

    const engine = betterPermission({
      actions: {
        "user:delete": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [createWhitelistPlugin({ store })],
    });

    const result = await engine.evaluate("user:delete", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });

  test("filters by actions when specified", async () => {
    const store = createInMemoryWhitelistStore();
    await store.add("u1", "user:delete");

    const engine = betterPermission({
      actions: {
        "user:delete": () => ({ allowed: false }),
        "other:action": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createWhitelistPlugin({
          store,
          actions: ["user:delete"],
        }),
      ],
    });

    const whitelisted = await engine.evaluate("user:delete", {
      user: { id: "u1" },
    });
    expect(whitelisted.allowed).toBe(true);

    const notWhitelisted = await engine.evaluate("other:action", {
      user: { id: "u1" },
    });
    expect(notWhitelisted.allowed).toBe(false);
    expect(notWhitelisted.reason).toBe("core");
  });

  test("uses getUserId when provided", async () => {
    const store = createInMemoryWhitelistStore();
    await store.add("custom-id", "user:delete");

    const engine = betterPermission({
      actions: {
        "user:delete": () => ({ allowed: false }),
      },
      plugins: [
        createWhitelistPlugin({
          store,
          getUserId: (ctx) => (ctx as { customUserId?: string }).customUserId ?? null,
        }),
      ],
    });

    const result = await engine.evaluate("user:delete", {
      customUserId: "custom-id",
    });

    expect(result.allowed).toBe(true);
  });
});
