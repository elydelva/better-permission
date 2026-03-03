import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createHonoHandler } from "@better-permission/handler-hono";
import { createDevtoolsPlugin } from "@better-permission/plugin-devtools";
import { Hono } from "hono";

function createApp(authContext?: { user: { id: string; roles?: string[] } }) {
  const ctx = authContext ?? { user: { id: "u1", roles: ["admin"] } };
  const engine = betterPermission({
    actions: {
      "user:delete": (c) => ({
        allowed: c.user?.roles?.includes("admin") ?? false,
        reason: c.user?.roles?.includes("admin") ? "admin" : "forbidden",
      }),
      "user:read": () => ({ allowed: true, reason: "public" }),
    },
    plugins: [createDevtoolsPlugin()],
  });
  const handler = createHonoHandler(engine, {
    basePath: "/api",
    getAuthContext: () => ctx,
  });
  const app = new Hono();
  app.all("/api/*", handler);
  return { app, engine, authContext: ctx };
}

async function fetchJson(
  app: { fetch: (req: Request) => Response | Promise<Response> },
  url: string,
  init?: RequestInit
) {
  const base = "http://localhost";
  const res = await Promise.resolve(app.fetch(new Request(base + url, init)));
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  return { status: res.status, body };
}

describe("E2E Hono", () => {
  test("GET /api/permissions/actions returns actions list", async () => {
    const { app } = createApp();
    const { status, body } = await fetchJson(app, "/api/permissions/actions");
    expect(status).toBe(200);
    expect(body).toHaveProperty("actions");
    expect(Array.isArray(body.actions)).toBe(true);
    expect(body.actions).toContain("user:delete");
    expect(body.actions).toContain("user:read");
  });

  test("POST /api/permissions/evaluate returns allowed for admin", async () => {
    const { app } = createApp();
    const { status, body } = await fetchJson(app, "/api/permissions/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "user:delete", context: {} }),
    });
    expect(status).toBe(200);
    expect(body.allowed).toBe(true);
    expect(body.reason).toBe("admin");
  });

  test("POST /api/permissions/evaluate returns denied for non-admin", async () => {
    const { app } = createApp({ user: { id: "u2", roles: ["member"] } });
    const { status, body } = await fetchJson(app, "/api/permissions/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "user:delete", context: {} }),
    });
    expect(status).toBe(200);
    expect(body.allowed).toBe(false);
    expect(body.reason).toBe("forbidden");
  });

  test("POST /api/permissions/evaluate returns 400 for invalid body", async () => {
    const { app } = createApp();
    const { status } = await fetchJson(app, "/api/permissions/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    expect(status).toBe(400);
  });

  test("POST /api/permissions/evaluate for unknown action returns 404", async () => {
    const { app } = createApp();
    const { status } = await fetchJson(app, "/api/permissions/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unknown:action", context: {} }),
    });
    expect(status).toBe(404);
  });

  test("POST /api/permissions/devtools/simulate returns results for all actions", async () => {
    const { app } = createApp();
    const { status, body } = await fetchJson(app, "/api/permissions/devtools/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ context: { user: { id: "u1", roles: ["admin"] } } }),
    });
    expect(status).toBe(200);
    expect(body).toHaveProperty("user:delete");
    expect(body).toHaveProperty("user:read");
    expect(body["user:delete"].allowed).toBe(true);
    expect(body["user:read"].allowed).toBe(true);
  });
});
