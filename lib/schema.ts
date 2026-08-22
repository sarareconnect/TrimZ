import { pgTable, uuid, varchar, text, timestamp, integer } from 'drizzle-orm/pg-core';

export const shops = pgTable('shops', {
  id: uuid('id').defaultRandom().primaryKey(),
  shop_name: varchar('shop_name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  pin: varchar('pin', { length: 10 }).notNull(),
  instagram_link: text('instagram_link'),
  subscription_started_at: timestamp('subscription_started_at').notNull().defaultNow(),
  subscription_expires_at: timestamp('subscription_expires_at'),
  subscription_months: integer('subscription_months').notNull().default(1),
  payment_status: varchar('payment_status', { length: 20 }).notNull().default('paid'),
  notes: text('notes'),
  created_at: timestamp('created_at').defaultNow(),
});

export type Shop = typeof shops.$inferSelect;
export type NewShop = typeof shops.$inferInsert;
