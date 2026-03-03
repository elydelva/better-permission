import { describe, expect, test } from "bun:test";
import { ActionRegistry } from "./actions.js";

describe("ActionRegistry", () => {
  test("add and get returns condition", () => {
    const registry = new ActionRegistry();
    const fn = () => ({ allowed: true });
    registry.add("test:action", fn);

    expect(registry.get("test:action")).toBe(fn);
  });

  test("has returns true for registered action", () => {
    const registry = new ActionRegistry();
    registry.add("test:action", () => ({ allowed: true }));

    expect(registry.has("test:action")).toBe(true);
    expect(registry.has("unknown")).toBe(false);
  });

  test("list returns all action keys", () => {
    const registry = new ActionRegistry();
    registry.add("a:1", () => ({ allowed: false }));
    registry.add("b:2", () => ({ allowed: false }));

    expect(registry.list()).toEqual(["a:1", "b:2"]);
  });

  test("size returns count", () => {
    const registry = new ActionRegistry();
    expect(registry.size()).toBe(0);

    registry.add("a", () => ({ allowed: false }));
    expect(registry.size()).toBe(1);

    registry.add("b", () => ({ allowed: false }));
    expect(registry.size()).toBe(2);
  });
});
