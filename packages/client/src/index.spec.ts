import { describe, expect, test } from "bun:test";
import { createBetterPermissionClient } from "./index.js";

describe("createBetterPermissionClient", () => {
  test("actions.list returns actions from API", async () => {
    const client = createBetterPermissionClient({
      baseURL: "http://test",
      fetchFn: async (url) => {
        expect(url).toContain("/permissions/actions");
        return new Response(JSON.stringify({ actions: ["a:1", "b:2"] }), {
          status: 200,
        });
      },
    });

    const actions = await client.actions.list();
    expect(actions).toEqual(["a:1", "b:2"]);
  });

  test("evaluate sends action and context", async () => {
    const client = createBetterPermissionClient({
      baseURL: "http://test",
      fetchFn: async (url, init) => {
        expect(url).toContain("/permissions/evaluate");
        expect(init?.method).toBe("POST");
        const body = JSON.parse((init?.body as string) ?? "{}");
        expect(body.action).toBe("user:delete");
        expect(body.context).toEqual({ user: { id: "u1" } });
        return new Response(JSON.stringify({ allowed: true, reason: "admin" }), { status: 200 });
      },
    });

    const result = await client.evaluate("user:delete", {
      user: { id: "u1" },
    });
    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("admin");
  });

  test("evaluate throws on non-ok response", async () => {
    const client = createBetterPermissionClient({
      baseURL: "http://test",
      fetchFn: async () => new Response(JSON.stringify({ message: "Forbidden" }), { status: 403 }),
    });

    await expect(client.evaluate("x", {})).rejects.toThrow("Forbidden");
  });
});
