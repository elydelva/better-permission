import type { WhitelistStore } from "@better-permission/types";
import { and, eq } from "drizzle-orm";
import { type WhitelistTable, createWhitelistTable } from "./schema.js";

export interface DrizzleWhitelistStoreOptions {
  tablePrefix?: string;
}

type WhitelistRow = { userId: string; action: string };

/** Minimal db interface for Drizzle SQLite. Use with drizzle-orm. */
export interface DrizzleWhitelistDb {
  select(): {
    from(table: unknown): PromiseLike<WhitelistRow[]> & {
      where(cond: unknown): Promise<WhitelistRow[]>;
    };
  };
  insert(table: unknown): { values(v: Record<string, unknown>): Promise<unknown> };
  delete(table: unknown): { where(cond: unknown): Promise<unknown> };
}

/**
 * Drizzle ORM WhitelistStore for better-permission.
 * Uses SQLite schema; for PostgreSQL use a similar table with pgTable.
 */
export function createDrizzleWhitelistStore(
  db: DrizzleWhitelistDb,
  options: DrizzleWhitelistStoreOptions = {}
): WhitelistStore {
  const prefix = options.tablePrefix ?? "bp_";
  const table = createWhitelistTable(prefix) as WhitelistTable;

  return {
    async has(userId: string, action: string): Promise<boolean> {
      const rows = await db
        .select()
        .from(table)
        .where(and(eq(table.userId, userId), eq(table.action, action)));
      return rows.length > 0;
    },
    async add(userId: string, action: string): Promise<void> {
      await db.insert(table).values({ userId, action });
    },
    async remove(userId: string, action: string): Promise<void> {
      await db.delete(table).where(and(eq(table.userId, userId), eq(table.action, action)));
    },
    async list(userId?: string): Promise<WhitelistRow[]> {
      const base = db.select().from(table);
      if (userId != null) {
        return base.where(eq(table.userId, userId));
      }
      return Promise.resolve(base);
    },
  };
}

export { createWhitelistTable } from "./schema.js";
