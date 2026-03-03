import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createInMemoryRateLimitStore, createRateLimitPlugin } from "./index.js";

describe("createRateLimitPlugin", () => {
  test("allows under limit", async () => {
    const store = createInMemoryRateLimitStore();
    const engine = betterPermission({
      actions: { "test:action": () => ({ allowed: true }) },
      plugins: [createRateLimitPlugin({ store, limit: 2, windowMs: 60000 })],
    });

    const r1 = await engine.evaluate("test:action", { user: { id: "u1" } });
    expect(r1.allowed).toBe(true);

    const r2 = await engine.evaluate("test:action", { user: { id: "u1" } });
    expect(r2.allowed).toBe(true);
  });

  test("denies over limit", async () => {
    const store = createInMemoryRateLimitStore();
    const engine = betterPermission({
      actions: { "test:action": () => ({ allowed: true }) },
      plugins: [createRateLimitPlugin({ store, limit: 2, windowMs: 60000 })],
    });

    await engine.evaluate("test:action", { user: { id: "u1" } });
    await engine.evaluate("test:action", { user: { id: "u1" } });
    const r3 = await engine.evaluate("test:action", { user: { id: "u1" } });

    expect(r3.allowed).toBe(false);
    expect(r3.reason).toBe("rate_limit");
    expect(r3.detail).toHaveProperty("retryAfter");
  });
});
