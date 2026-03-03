import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createInMemoryQuotaStore } from "./createInMemoryQuotaStore.js";
import { createQuotaPlugin } from "./index.js";

describe("createQuotaPlugin", () => {
  test("allows when under quota", async () => {
    const store = createInMemoryQuotaStore();

    const engine = betterPermission({
      actions: {
        "export:data": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createQuotaPlugin({
          store,
          rules: [{ action: "export:data", max: 10, period: "month" }],
        }),
      ],
    });

    const result = await engine.evaluate("export:data", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });

  test("denies when over quota", async () => {
    const store = createInMemoryQuotaStore();
    const periodKey = new Date().toISOString().slice(0, 7);
    await store.increment("u1", "export:data", periodKey);
    await store.increment("u1", "export:data", periodKey);
    await store.increment("u1", "export:data", periodKey);

    const engine = betterPermission({
      actions: {
        "export:data": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [
        createQuotaPlugin({
          store,
          rules: [{ action: "export:data", max: 2, period: "month" }],
        }),
      ],
    });

    const result = await engine.evaluate("export:data", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("quota");
    expect(result.detail).toEqual({ used: 3, max: 2 });
  });

  test("returns null when no userId", async () => {
    const store = createInMemoryQuotaStore();

    const engine = betterPermission({
      actions: {
        "export:data": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [
        createQuotaPlugin({
          store,
          rules: [{ action: "export:data", max: 10, period: "month" }],
          getUserId: () => null,
        }),
      ],
    });

    const result = await engine.evaluate("export:data", {});

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("core");
  });
});
