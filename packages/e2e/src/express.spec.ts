import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createExpressHandler } from "@better-permission/handler-express";
import { createDevtoolsPlugin } from "@better-permission/plugin-devtools";
import express from "express";
import supertest from "supertest";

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
  const handler = createExpressHandler(engine, {
    basePath: "/api",
    getAuthContext: () => ctx,
  });
  const app = express();
  app.use(express.json());
  app.use("/api", handler);
  return { app, engine, authContext: ctx };
}

describe("E2E Express", () => {
  test("GET /api/permissions/actions returns actions list", async () => {
    const { app } = createApp();
    const res = await supertest(app).get("/api/permissions/actions").expect(200);
    expect(res.body).toHaveProperty("actions");
    expect(Array.isArray(res.body.actions)).toBe(true);
    expect(res.body.actions).toContain("user:delete");
    expect(res.body.actions).toContain("user:read");
  });

  test("POST /api/permissions/evaluate returns allowed for admin", async () => {
    const { app } = createApp();
    const res = await supertest(app)
      .post("/api/permissions/evaluate")
      .send({ action: "user:delete", context: {} })
      .expect(200);
    expect(res.body.allowed).toBe(true);
    expect(res.body.reason).toBe("admin");
  });

  test("POST /api/permissions/evaluate returns denied for non-admin", async () => {
    const { app } = createApp({ user: { id: "u2", roles: ["member"] } });
    const res = await supertest(app)
      .post("/api/permissions/evaluate")
      .send({ action: "user:delete", context: {} })
      .expect(200);
    expect(res.body.allowed).toBe(false);
    expect(res.body.reason).toBe("forbidden");
  });

  test("POST /api/permissions/evaluate returns 400 for invalid body", async () => {
    const { app } = createApp();
    await supertest(app).post("/api/permissions/evaluate").send({}).expect(400);
  });

  test("POST /api/permissions/evaluate for unknown action returns 404", async () => {
    const { app } = createApp();
    const res = await supertest(app)
      .post("/api/permissions/evaluate")
      .send({ action: "unknown:action", context: {} });
    expect(res.status).toBe(404);
  });

  test("POST /api/permissions/devtools/simulate returns results for all actions", async () => {
    const { app } = createApp();
    const res = await supertest(app)
      .post("/api/permissions/devtools/simulate")
      .send({ context: { user: { id: "u1", roles: ["admin"] } } })
      .expect(200);
    expect(res.body).toHaveProperty("user:delete");
    expect(res.body).toHaveProperty("user:read");
    expect(res.body["user:delete"].allowed).toBe(true);
    expect(res.body["user:read"].allowed).toBe(true);
  });
});
