import { jsonb, pgTable, text, timestamp, boolean, integer, varchar, index } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  // Firebase Auth uid. This is also the business user id referenced by billing,
  // credits, and subscriptions.
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(true).notNull(),
  image: text("image"),
  // total available credits for the user
  credits: integer("credits").default(0).notNull(),
  // user role: 'admin' | 'user'
  role: text("role").default("user").notNull(),
  // current subscription plan
  planKey: text("plan_key").default("free"),
  // ban status
  banned: boolean("banned").default(false).notNull(),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// Payment records for subscription checkouts and renewals.
export const payment = pgTable("payment", {
  id: text("id").primaryKey(),
  provider: varchar("provider", { length: 32 }).default("stripe").notNull(),
  providerPaymentId: text("provider_payment_id").notNull().unique(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  amountCents: integer("amount_cents").notNull(),
  currency: varchar("currency", { length: 8 }).default("usd").notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  type: varchar("type", { length: 32 }).notNull(), // 'subscription'
  planKey: varchar("plan_key", { length: 64 }),
  creditsGranted: integer("credits_granted").default(0).notNull(),
  raw: text("raw"), // store provider payload as JSON string
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Active subscriptions
export const subscription = pgTable("subscription", {
  id: text("id").primaryKey(),
  provider: varchar("provider", { length: 32 }).default("stripe").notNull(),
  providerSubId: text("provider_sub_id").notNull().unique(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  planKey: varchar("plan_key", { length: 64 }).notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  currentPeriodEnd: timestamp("current_period_end"),
  raw: text("raw"), // store provider payload as JSON string
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const creditBalanceBucket = pgTable(
  "credit_balance_bucket",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    sourceType: varchar("source_type", { length: 64 }).notNull(),
    originalAmount: integer("original_amount").notNull(),
    remainingAmount: integer("remaining_amount").notNull(),
    expiresAt: timestamp("expires_at"),
    priority: integer("priority").default(100).notNull(),
    referenceId: text("reference_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  table => [
    index("credit_balance_bucket_user_expiry_idx").on(
      table.userId,
      table.expiresAt,
    ),
    index("credit_balance_bucket_user_remaining_idx").on(
      table.userId,
      table.remainingAmount,
    ),
  ],
);

// Credit ledger for auditability
export const creditLedger = pgTable("credit_ledger", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  delta: integer("delta").notNull(),
  reason: varchar("reason", { length: 64 }).notNull(), // 'subscription_cycle' | 'adjustment' | ...
  bucketId: text("bucket_id").references(() => creditBalanceBucket.id, { onDelete: "set null" }),
  paymentId: text("payment_id"),
  expiresAt: timestamp("expires_at"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const subscriptionCreditSchedule = pgTable(
  "subscription_credit_schedule",
  {
    id: text("id").primaryKey(),
    subscriptionId: text("subscription_id")
      .notNull()
      .references(() => subscription.id, { onDelete: "cascade" })
      .unique(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    planKey: varchar("plan_key", { length: 64 }).notNull(),
    creditsPerGrant: integer("credits_per_grant").notNull(),
    intervalMonths: integer("interval_months").notNull(),
    grantsRemaining: integer("grants_remaining").notNull(),
    totalCreditsRemaining: integer("total_credits_remaining").notNull(),
    nextGrantAt: timestamp("next_grant_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  table => [
    index("subscription_credit_schedule_next_grant_idx").on(table.nextGrantAt),
  ],
);

export const subscriptionPlanChange = pgTable(
  "subscription_plan_change",
  {
    id: text("id").primaryKey(),
    provider: varchar("provider", { length: 32 }).default("stripe").notNull(),
    providerSubId: text("provider_sub_id").notNull(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    fromPlanKey: varchar("from_plan_key", { length: 64 }).notNull(),
    toPlanKey: varchar("to_plan_key", { length: 64 }).notNull(),
    status: varchar("status", { length: 32 }).notNull(),
    creditGrantMode: varchar("credit_grant_mode", { length: 32 }).notNull(),
    creditDelta: integer("credit_delta").default(0).notNull(),
    scheduleGrantsRemaining: integer("schedule_grants_remaining"),
    scheduleNextGrantAt: timestamp("schedule_next_grant_at"),
    requestedAt: timestamp("requested_at").defaultNow().notNull(),
    appliedPaymentId: text("applied_payment_id"),
    raw: text("raw"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  table => [
    index("subscription_plan_change_sub_status_idx").on(
      table.providerSubId,
      table.status,
    ),
    index("subscription_plan_change_user_status_idx").on(
      table.userId,
      table.status,
    ),
  ],
);

export const aiGeneration = pgTable(
  "ai_generation",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    toolKey: varchar("tool_key", { length: 64 }).notNull(),
    input: jsonb("input").notNull(),
    output: jsonb("output"),
    provider: varchar("provider", { length: 64 }).notNull(),
    model: varchar("model", { length: 128 }).notNull(),
    creditsCost: integer("credits_cost").notNull(),
    status: varchar("status", { length: 32 }).notNull(),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  table => [
    index("ai_generation_user_tool_created_idx").on(
      table.userId,
      table.toolKey,
      table.createdAt,
    ),
  ],
);
