import { pgTable, text, timestamp, integer, json } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const lessons = pgTable("lessons", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  source: text("source").notNull().default("ai"),
  authorUserId: text("author_user_id"),
  generatedAt: timestamp("generated_at", { withTimezone: true }).defaultNow().notNull(),
  fullLessonJson: json("full_lesson_json").notNull(),
  status: text("status").notNull().default("active"),
  timeAvailable: text("time_available"),
  classSize: text("class_size"),
  instructions: text("instructions"),
});

export type Lesson = typeof lessons.$inferSelect;

export const insertLessonSchema = z.object({
  title: z.string(),
  category: z.string(),
  source: z.enum(["ai", "community"]).default("ai"),
  authorUserId: z.string().optional(),
  fullLessonJson: z.record(z.unknown()),
  status: z.enum(["active", "pending_review"]).default("active"),
  timeAvailable: z.string().optional(),
  classSize: z.string().optional(),
  instructions: z.string().optional(),
});

export type InsertLesson = z.infer<typeof insertLessonSchema>;
