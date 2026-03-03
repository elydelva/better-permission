import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { type AuditStore, createAuditPlugin } from "./index.js";

describe("createAuditPlugin", () => {
  test("calls store.append on evaluate", async () => {
    const entries: { action: string; result: { allowed: boolean } }[] = [];
    const store: AuditStore = {
      append: async (entry) => {
        entries.push({ action: entry.action, result: entry.result });
      },
    };

    const engine = betterPermission({
      actions: {
        "test:action": () => ({ allowed: true, reason: "ok" }),
      },
      plugins: [createAuditPlugin(store)],
    });

    await engine.evaluate("test:action", { user: { id: "u1" } });

    expect(entries).toHaveLength(1);
    expect(entries[0]?.action).toBe("test:action");
    expect(entries[0]?.result.allowed).toBe(true);
  });
});
