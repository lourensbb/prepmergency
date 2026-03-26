import { pgTable, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  school: text("school"),
  subjectArea: text("subject_area"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).defaultNow().notNull(),
  freeUsageCount: integer("free_usage_count").default(0).notNull(),
  bonusCredits: integer("bonus_credits").default(0).notNull(),
  referralCode: text("referral_code").notNull().unique(),
  referredBy: text("referred_by"),
  otpHash: text("otp_hash"),
  otpExpiresAt: timestamp("otp_expires_at", { withTimezone: true }),
  marketingConsent: integer("marketing_consent").default(1).notNull(),
  emailVerified: integer("email_verified").default(0).notNull(),
  unsubscribeToken: text("unsubscribe_token"),
  isPro: boolean("is_pro").default(false).notNull(),
  proExpiresAt: timestamp("pro_expires_at", { withTimezone: true }),
  hasSeenBenefits: boolean("has_seen_benefits").default(false).notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  lastActiveAt: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
