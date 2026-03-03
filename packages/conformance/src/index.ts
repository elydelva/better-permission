import { describe, expect, test } from "bun:test";
import type { WhitelistStore } from "@better-permission/types";

export interface WhitelistStoreConformanceOptions {
  store: WhitelistStore;
}

/**
 * Run conformance tests against a WhitelistStore implementation.
 */
export function runWhitelistStoreConformanceTests(options: WhitelistStoreConformanceOptions): void {
  const { store } = options;

  describe("WhitelistStore conformance", () => {
    test("has returns false when not added", async () => {
      const result = await store.has("u1", "action:1");
      expect(result).toBe(false);
    });

    test("add and has round-trip", async () => {
      await store.add("u1", "action:test");
      const result = await store.has("u1", "action:test");
      expect(result).toBe(true);
    });

    test("remove removes entry", async () => {
      await store.add("u1", "action:remove");
      await store.remove("u1", "action:remove");
      const result = await store.has("u1", "action:remove");
      expect(result).toBe(false);
    });

    test("list returns all entries", async () => {
      const unique = `u-${Date.now()}`;
      await store.add(unique, "a1");
      await store.add(unique, "a2");
      const items = await store.list(unique);
      expect(items.length).toBeGreaterThanOrEqual(2);
      expect(items).toContainEqual({ userId: unique, action: "a1" });
      expect(items).toContainEqual({ userId: unique, action: "a2" });
    });

    test("list with userId filters by user", async () => {
      const u1 = `u1-${Date.now()}`;
      const u2 = `u2-${Date.now()}`;
      await store.add(u1, "a1");
      await store.add(u2, "a1");
      const filtered = await store.list(u1);
      expect(filtered.every((x: { userId: string; action: string }) => x.userId === u1)).toBe(true);
    });
  });
}
