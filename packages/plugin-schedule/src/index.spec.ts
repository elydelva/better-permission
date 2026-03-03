import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createSchedulePlugin } from "./index.js";

describe("createSchedulePlugin", () => {
  test("allows when within window", async () => {
    const past = new Date(Date.now() - 86400000).toISOString();
    const future = new Date(Date.now() + 86400000).toISOString();

    const engine = betterPermission({
      actions: {
        "export:data": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [createSchedulePlugin([{ action: "export:data", from: past, to: future }])],
    });

    const result = await engine.evaluate("export:data", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });

  test("denies when outside window", async () => {
    const past = new Date(Date.now() - 86400000 * 2).toISOString();
    const pastEnd = new Date(Date.now() - 86400000).toISOString();

    const engine = betterPermission({
      actions: {
        "export:data": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [createSchedulePlugin([{ action: "export:data", from: past, to: pastEnd }])],
    });

    const result = await engine.evaluate("export:data", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("schedule");
  });

  test("returns null for unregistered action", async () => {
    const engine = betterPermission({
      actions: {
        "other:action": () => ({ allowed: true, reason: "core" }),
      },
      plugins: [
        createSchedulePlugin([{ action: "export:data", from: "2020-01-01", to: "2030-01-01" }]),
      ],
    });

    const result = await engine.evaluate("other:action", {
      user: { id: "u1", roles: [] },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("core");
  });
});
