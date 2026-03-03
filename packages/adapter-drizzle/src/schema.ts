import { sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

export function createWhitelistTable(tablePrefix: string) {
  const name = `${tablePrefix}whitelist`;
  return sqliteTable(
    name,
    {
      userId: text("user_id").notNull(),
      action: text("action").notNull(),
    },
    (t) => [unique().on(t.userId, t.action)]
  );
}

export type WhitelistTable = ReturnType<typeof createWhitelistTable>;
