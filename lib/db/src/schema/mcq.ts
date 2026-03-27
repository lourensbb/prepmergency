import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  unique,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const mcqQuestions = pgTable(
  "mcq_questions",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    questionText: text("question_text").notNull(),
    optionA: text("option_a").notNull(),
    optionB: text("option_b").notNull(),
    optionC: text("option_c").notNull(),
    optionD: text("option_d").notNull(),
    correctAnswer: text("correct_answer").notNull(),
    explanation: text("explanation").notNull(),
    difficulty: integer("difficulty").notNull().default(1),
    category: text("category").notNull(),
    subcategory: text("subcategory"),
    cognitiveSkill: text("cognitive_skill").notNull().default("recall"),
    timeEstimateSecs: integer("time_estimate_secs").notNull().default(30),
    source: text("source").notNull().default("ai"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("mcq_questions_category_idx").on(table.category),
    index("mcq_questions_difficulty_idx").on(table.difficulty),
    index("mcq_questions_cognitive_idx").on(table.cognitiveSkill),
  ]
);

export const mcqTags = pgTable("mcq_tags", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull().unique(),
});

export const mcqQuestionTags = pgTable(
  "mcq_question_tags",
  {
    questionId: integer("question_id")
      .notNull()
      .references(() => mcqQuestions.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => mcqTags.id, { onDelete: "cascade" }),
  },
  (table) => [
    unique("mcq_question_tags_uniq").on(table.questionId, table.tagId),
    index("mcq_question_tags_tag_idx").on(table.tagId),
  ]
);

export const mcqUserStats = pgTable("mcq_user_stats", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(1),
  streak: integer("streak").notNull().default(0),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).defaultNow().notNull(),
});

export const mcqAttempts = pgTable(
  "mcq_attempts",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    userId: text("user_id")
      .references(() => users.id, { onDelete: "cascade" }),
    questionId: integer("question_id")
      .notNull()
      .references(() => mcqQuestions.id, { onDelete: "cascade" }),
    selectedAnswer: text("selected_answer").notNull(),
    isCorrect: boolean("is_correct").notNull(),
    timeTakenMs: integer("time_taken_ms"),
    attemptedAt: timestamp("attempted_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("mcq_attempts_user_idx").on(table.userId),
    index("mcq_attempts_question_idx").on(table.questionId),
    index("mcq_attempts_date_idx").on(table.attemptedAt),
  ]
);

export const mcqCategoryPerformance = pgTable(
  "mcq_category_performance",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    category: text("category").notNull(),
    totalAttempts: integer("total_attempts").notNull().default(0),
    correctCount: integer("correct_count").notNull().default(0),
    lastAttemptedAt: timestamp("last_attempted_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    unique("mcq_category_performance_uniq").on(table.userId, table.category),
    index("mcq_category_performance_user_idx").on(table.userId),
  ]
);

export const mcqSources = pgTable("mcq_sources", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  url: text("url"),
  category: text("category").notNull().default("custom"),
  questionCount: integer("question_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const mcqSourceQuestions = pgTable(
  "mcq_source_questions",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    sourceId: integer("source_id")
      .notNull()
      .references(() => mcqSources.id, { onDelete: "cascade" }),
    questionText: text("question_text").notNull(),
    optionA: text("option_a").notNull(),
    optionB: text("option_b").notNull(),
    optionC: text("option_c").notNull(),
    optionD: text("option_d").notNull(),
    correctAnswer: text("correct_answer").notNull(),
    explanation: text("explanation").notNull(),
    difficulty: integer("difficulty").notNull().default(2),
    category: text("category").notNull().default("custom"),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("mcq_source_questions_source_idx").on(table.sourceId),
    index("mcq_source_questions_status_idx").on(table.status),
  ]
);

export type McqQuestion = typeof mcqQuestions.$inferSelect;
export type McqTag = typeof mcqTags.$inferSelect;
export type McqUserStats = typeof mcqUserStats.$inferSelect;
export type McqAttempt = typeof mcqAttempts.$inferSelect;
export type McqCategoryPerformance = typeof mcqCategoryPerformance.$inferSelect;
export type McqSource = typeof mcqSources.$inferSelect;
export type McqSourceQuestion = typeof mcqSourceQuestions.$inferSelect;
