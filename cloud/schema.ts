import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const trainers = sqliteTable('trainers', {
  handle: text('handle').primaryKey(),
  credential: text('credential').notNull().unique(),
  key: text('key').notNull(),
  counter: integer('counter').notNull(),
  data: text('data').notNull(),
  revision: integer('revision').notNull(),
  updated: integer('updated').notNull(),
});
export const sessions = sqliteTable(
  'sessions',
  {
    token: text('token').primaryKey(),
    handle: text('handle')
      .notNull()
      .references(() => trainers.handle, { onDelete: 'cascade' }),
    expires: integer('expires').notNull(),
  },
  (table) => [index('session_expiry').on(table.expires)],
);
export const ceremonies = sqliteTable(
  'ceremonies',
  {
    token: text('token').primaryKey(),
    action: text('action').notNull(),
    challenge: text('challenge').notNull(),
    handle: text('handle').notNull(),
    expires: integer('expires').notNull(),
  },
  (table) => [index('ceremony_expiry').on(table.expires)],
);
