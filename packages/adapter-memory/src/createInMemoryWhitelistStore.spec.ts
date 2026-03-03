import { describe, expect, test } from "bun:test";
import { createInMemoryWhitelistStore } from "./createInMemoryWhitelistStore.js";

describe("createInMemoryWhitelistStore", () => {
  test("has returns false when not added", async () => {
    const store = createInMemoryWhitelistStore();
    expect(await store.has("u1", "action:1")).toBe(false);
  });

  test("add and has returns true", async () => {
    const store = createInMemoryWhitelistStore();
    await store.add("u1", "action:1");
    expect(await store.has("u1", "action:1")).toBe(true);
  });

  test("remove removes entry", async () => {
    const store = createInMemoryWhitelistStore();
    await store.add("u1", "action:1");
    await store.remove("u1", "action:1");
    expect(await store.has("u1", "action:1")).toBe(false);
  });

  test("list returns all entries", async () => {
    const store = createInMemoryWhitelistStore();
    await store.add("u1", "a1");
    await store.add("u1", "a2");
    await store.add("u2", "a1");

    const all = await store.list();
    expect(all).toHaveLength(3);
    expect(all).toContainEqual({ userId: "u1", action: "a1" });
    expect(all).toContainEqual({ userId: "u1", action: "a2" });
    expect(all).toContainEqual({ userId: "u2", action: "a1" });
  });

  test("list with userId filters by user", async () => {
    const store = createInMemoryWhitelistStore();
    await store.add("u1", "a1");
    await store.add("u1", "a2");
    await store.add("u2", "a1");

    const filtered = await store.list("u1");
    expect(filtered).toHaveLength(2);
    expect(filtered).toContainEqual({ userId: "u1", action: "a1" });
    expect(filtered).toContainEqual({ userId: "u1", action: "a2" });
  });
});
