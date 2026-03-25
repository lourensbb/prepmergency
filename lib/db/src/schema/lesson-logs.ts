import { pgTable, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { users } from "./users";

export const lessonLogs = pgTable("lesson_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  lessonId: text("lesson_id").notNull(),
  lessonTitle: text("lesson_title").notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }).notNull(),
  starRating: integer("star_rating").notNull(),
  reviewText: text("review_text"),
  recommended: boolean("recommended").default(false).notNull(),
});

export const insertLessonLogSchema = createInsertSchema(lessonLogs).omit({}).extend({
  starRating: z.number().int().min(1).max(5),
  reviewText: z.string().max(280).optional(),
});

export type LessonLog = typeof lessonLogs.$inferSelect;
export type InsertLessonLog = z.infer<typeof insertLessonLogSchema>;
