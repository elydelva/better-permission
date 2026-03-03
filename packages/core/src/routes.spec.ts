import { describe, expect, test } from "bun:test";
import { buildRoutes } from "./routes.js";

describe("buildRoutes", () => {
  test("returns core routes when no plugins", () => {
    const routes = buildRoutes();

    expect(routes).toHaveLength(2);
    expect(routes.map((r) => r.path)).toContain("/permissions/actions");
    expect(routes.map((r) => r.path)).toContain("/permissions/evaluate");
    expect(routes.find((r) => r.path === "/permissions/actions")?.method).toBe("GET");
    expect(routes.find((r) => r.path === "/permissions/evaluate")?.method).toBe("POST");
  });

  test("merges plugin routes", () => {
    const plugin = {
      name: "devtools",
      routes: [
        {
          method: "GET",
          path: "/permissions/devtools/actions",
          handler: async () => ({ status: 200 }),
        },
      ],
    };

    const routes = buildRoutes([plugin]);

    expect(routes).toHaveLength(3);
    expect(routes.map((r) => r.path)).toContain("/permissions/devtools/actions");
  });

  test("handles plugins without routes", () => {
    const plugin = { name: "role", version: "1.0.0" };

    const routes = buildRoutes([plugin]);

    expect(routes).toHaveLength(2);
  });

  test("handles undefined plugins", () => {
    const routes = buildRoutes(undefined);

    expect(routes).toHaveLength(2);
  });
});
