import {
  boolean,
  char,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const planEnum = pgEnum("plan", ["free", "pro"]);
export const billingCycleEnum = pgEnum("billing_cycle", [
  "weekly",
  "monthly",
  "yearly",
]);

export const profiles = pgTable(
  "profiles",
  {
    // Matches auth.users.id from Supabase Auth
    id: uuid("id").primaryKey(),
    email: text("email").notNull(),
    plan: planEnum("plan").notNull().default("free"),
    defaultCurrency: char("default_currency", { length: 3 })
      .notNull()
      .default("USD"),
    remindersEnabled: boolean("reminders_enabled").notNull().default(true),
    reminderDays: integer("reminder_days").notNull().default(3),
    stripeCustomerId: text("stripe_customer_id"),
    stripeSubscriptionId: text("stripe_subscription_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("profiles_stripe_customer_id_idx").on(t.stripeCustomerId)],
);

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  color: text("color").notNull(),
});

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    cost: numeric("cost", { precision: 10, scale: 2 }).notNull(),
    currency: char("currency", { length: 3 }).notNull().default("USD"),
    billingCycle: billingCycleEnum("billing_cycle").notNull().default("monthly"),
    nextRenewal: date("next_renewal").notNull(),
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    notes: text("notes"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("subscriptions_user_id_idx").on(t.userId),
    index("subscriptions_user_renewal_idx").on(t.userId, t.nextRenewal),
  ],
);

export const reminderLog = pgTable(
  "reminder_log",
  {
    id: serial("id").primaryKey(),
    subscriptionId: uuid("subscription_id")
      .notNull()
      .references(() => subscriptions.id, { onDelete: "cascade" }),
    renewalDate: date("renewal_date").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("reminder_log_sub_renewal_uidx").on(
      t.subscriptionId,
      t.renewalDate,
    ),
  ],
);

export type Profile = typeof profiles.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;
