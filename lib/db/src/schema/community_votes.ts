import { pgTable, text, timestamp, integer, uniqueIndex } from "drizzle-orm/pg-core";

export const communityVotes = pgTable(
  "community_votes",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    userId: text("user_id").notNull(),
    lessonId: integer("lesson_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("community_votes_user_lesson_idx").on(table.userId, table.lessonId),
  ]
);

export type CommunityVote = typeof communityVotes.$inferSelect;
