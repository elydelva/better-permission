import { describe, expect, test } from "bun:test";
import { betterPermission } from "@better-permission/core";
import { createDevtoolsPlugin } from "./index.js";

function createMockReq(overrides: Record<string, unknown> = {}) {
  return {
    method: "POST",
    path: "/permissions/devtools/simulate",
    params: {},
    query: {},
    body: {},
    auth: undefined,
    ...overrides,
  };
}

describe("createDevtoolsPlugin", () => {
  test("adds devtools routes to engine", () => {
    const plugin = createDevtoolsPlugin();
    expect(plugin.name).toBe("devtools");
    expect(plugin.routes).toBeDefined();
    expect(plugin.routes?.length).toBe(3);
    const paths = plugin.routes?.map((r) => r.path) ?? [];
    expect(paths).toContain("/permissions/devtools/actions");
    expect(paths).toContain("/permissions/devtools/simulate");
    expect(paths).toContain("/permissions/devtools/explain");
  });

  test("engine with devtools plugin has routes", () => {
    const engine = betterPermission({
      actions: {
        "user:read": () => ({ allowed: true, reason: "public" }),
      },
      plugins: [createDevtoolsPlugin()],
    });
    const routes = engine.getRoutes();
    const devtoolsPaths = routes.filter((r) => r.path.includes("devtools")).map((r) => r.path);
    expect(devtoolsPaths).toContain("/permissions/devtools/actions");
    expect(devtoolsPaths).toContain("/permissions/devtools/simulate");
    expect(devtoolsPaths).toContain("/permissions/devtools/explain");
  });

  test("simulate handler returns results for all actions", async () => {
    const engine = betterPermission({
      actions: {
        "a:1": () => ({ allowed: true, reason: "ok" }),
        "b:2": () => ({ allowed: false, reason: "denied" }),
      },
      plugins: [createDevtoolsPlugin()],
    });
    const routes = engine.getRoutes();
    const simulateRoute = routes.find((r) => r.path === "/permissions/devtools/simulate");
    expect(simulateRoute).toBeDefined();
    if (!simulateRoute) throw new Error("Route not found");

    const res = await simulateRoute.handler({
      engine,
      req: createMockReq({
        body: { context: { user: { id: "u1" } } },
        auth: { user: { id: "u1" } },
      }),
    } as never);

    expect(res.status).toBe(200);
    const body = res.body as Record<string, { allowed: boolean; reason?: string }>;
    expect(body["a:1"].allowed).toBe(true);
    expect(body["a:1"].reason).toBe("ok");
    expect(body["b:2"].allowed).toBe(false);
    expect(body["b:2"].reason).toBe("denied");
  });

  test("explain handler returns result for single action", async () => {
    const engine = betterPermission({
      actions: {
        "user:read": () => ({ allowed: true, reason: "public" }),
      },
      plugins: [createDevtoolsPlugin()],
    });
    const routes = engine.getRoutes();
    const explainRoute = routes.find((r) => r.path === "/permissions/devtools/explain");
    expect(explainRoute).toBeDefined();
    if (!explainRoute) throw new Error("Route not found");

    const res = await explainRoute.handler({
      engine,
      req: createMockReq({
        body: { action: "user:read", context: {} },
        auth: {},
      }),
    } as never);

    expect(res.status).toBe(200);
    const body = res.body as { result: { allowed: boolean; reason?: string } };
    expect(body.result.allowed).toBe(true);
    expect(body.result.reason).toBe("public");
  });

  test("devtools actions handler returns actions list", async () => {
    const engine = betterPermission({
      actions: {
        "user:read": () => ({ allowed: true }),
      },
      plugins: [createDevtoolsPlugin()],
    });
    const routes = engine.getRoutes();
    const actionsRoute = routes.find((r) => r.path === "/permissions/devtools/actions");
    expect(actionsRoute).toBeDefined();
    if (!actionsRoute) throw new Error("Route not found");

    const res = await actionsRoute.handler({
      engine,
      req: createMockReq(),
    } as never);

    expect(res.status).toBe(200);
    const body = res.body as { actions: string[] };
    expect(body.actions).toContain("user:read");
  });
});
