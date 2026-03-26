import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";

export const appReviews = pgTable("app_reviews", {
  id: serial("id").primaryKey(),
  userId: text("user_id"),
  rating: integer("rating").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const appComments = pgTable("app_comments", {
  id: serial("id").primaryKey(),
  userId: text("user_id"),
  content: text("content").notNull(),
  status: text("status").default("pending").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type AppReview = typeof appReviews.$inferSelect;
export type AppComment = typeof appComments.$inferSelect;
