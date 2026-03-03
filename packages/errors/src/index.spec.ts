import { describe, expect, test } from "bun:test";
import { ActionNotFoundError, PermissionDeniedError, isPermissionError } from "./index.js";

describe("ActionNotFoundError", () => {
  test("has code ACTION_NOT_FOUND and statusCode 404", () => {
    const err = new ActionNotFoundError("user:delete");
    expect(err.code).toBe("ACTION_NOT_FOUND");
    expect(err.statusCode).toBe(404);
    expect(err.message).toContain("user:delete");
  });
});

describe("PermissionDeniedError", () => {
  test("has code FORBIDDEN and statusCode 403", () => {
    const err = new PermissionDeniedError("user:delete", "not admin");
    expect(err.code).toBe("FORBIDDEN");
    expect(err.statusCode).toBe(403);
    expect(err.message).toContain("user:delete");
    expect(err.message).toContain("not admin");
  });
});

describe("isPermissionError", () => {
  test("returns true for PermissionError instances", () => {
    expect(isPermissionError(new ActionNotFoundError("x"))).toBe(true);
    expect(isPermissionError(new PermissionDeniedError("x"))).toBe(true);
  });

  test("returns false for non-PermissionError", () => {
    expect(isPermissionError(new Error("generic"))).toBe(false);
    expect(isPermissionError(null)).toBe(false);
  });
});
