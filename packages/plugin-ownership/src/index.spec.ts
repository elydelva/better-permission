import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createOwnershipPlugin } from "./index.js";

describe("createOwnershipPlugin", () => {
  test("allows when user is owner", async () => {
    const engine = betterPermission({
      actions: {
        "post:edit": () => ({ allowed: false }),
      },
      plugins: [
        createOwnershipPlugin([
          {
            action: "post:edit",
            resolver: (ctx) => (ctx.resource as { authorId?: string })?.authorId ?? null,
          },
        ]),
      ],
    });

    const result = await engine.evaluate("post:edit", {
      user: { id: "u1" },
      resource: { authorId: "u1" },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("ownership");
  });

  test("denies when user is not owner", async () => {
    const engine = betterPermission({
      actions: {
        "post:edit": () => ({ allowed: false, reason: "core" }),
      },
      plugins: [
        createOwnershipPlugin([
          {
            action: "post:edit",
            resolver: (ctx) => (ctx.resource as { authorId?: string })?.authorId ?? null,
          },
        ]),
      ],
    });

    const result = await engine.evaluate("post:edit", {
      user: { id: "u2" },
      resource: { authorId: "u1" },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("core");
  });
});
