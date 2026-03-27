import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  index,
} from "drizzle-orm/pg-core";

export const funFacts = pgTable(
  "fun_facts",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    factText: text("fact_text").notNull().unique(),
    category: text("category").notNull(),
    difficulty: text("difficulty").notNull(),
    setNumber: integer("set_number").notNull(),
    approved: boolean("approved").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("fun_facts_category_idx").on(table.category),
    index("fun_facts_difficulty_idx").on(table.difficulty),
    index("fun_facts_approved_idx").on(table.approved),
  ]
);

export type FunFact = typeof funFacts.$inferSelect;
