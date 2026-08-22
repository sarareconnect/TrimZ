import { pgTable, uuid, varchar, text, timestamp } from 'drizzle-orm/pg-core';

export const shops = pgTable('shops', {
  id: uuid('id').defaultRandom().primaryKey(),
  shop_name: varchar('shop_name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  pin: varchar('pin', { length: 10 }).notNull(),
  instagram_link: text('instagram_link'),
  created_at: timestamp('created_at').defaultNow(),
});

export type Shop = typeof shops.$inferSelect;
export type NewShop = typeof shops.$inferInsert;
