import { Router, type IRouter } from "express";
import type { LessonPlan } from "@workspace/api-client-react";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

export interface SearchResponse {
  results: LessonPlan[];
  total: number;
}

router.get("/lessons/search", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const timeAvailable = typeof req.query.time === "string" ? req.query.time : undefined;

  if (!q) {
    res.json({ results: [], total: 0 } satisfies SearchResponse);
    return;
  }

  try {
    const results = await searchDatabase(q, category, timeAvailable);
    res.json({ results, total: results.length } satisfies SearchResponse);
  } catch (err) {
    req.log.error({ err }, "Error searching lessons");
    res.status(500).json({ error: "Failed to search lessons" });
  }
});

async function searchDatabase(
  q: string,
  category?: string,
  timeAvailable?: string,
): Promise<LessonPlan[]> {
  const terms = q
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 1)
    .map((t) => `${t}:*`)
    .join(" & ");

  if (!terms) return [];

  const result = await db.execute(sql`
    SELECT lesson_json,
           ts_rank(
             to_tsvector('english', coalesce(title, '') || ' ' || coalesce(category, '') || ' ' || coalesce(time_available, '') || ' ' || coalesce(class_energy, '')),
             to_tsquery('english', ${terms})
           ) as rank
    FROM lessons
    WHERE to_tsvector('english', coalesce(title, '') || ' ' || coalesce(category, '') || ' ' || coalesce(time_available, '') || ' ' || coalesce(class_energy, ''))
          @@ to_tsquery('english', ${terms})
    ${category ? sql`AND category = ${category}` : sql``}
    ${timeAvailable ? sql`AND time_available = ${timeAvailable}` : sql``}
    ORDER BY rank DESC
    LIMIT 30
  `);

  return (result.rows as Array<{ lesson_json: LessonPlan }>).map((r) => r.lesson_json);
}

export default router;
