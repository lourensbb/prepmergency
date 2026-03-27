import { Router } from "express";
import { db } from "@workspace/db";
import { funFacts } from "@workspace/db/schema";
import { eq, and, sql } from "drizzle-orm";

const VALID_CATEGORIES = new Set(["science", "biology", "space", "human_body", "random"]);

const router = Router();

router.get("/fun-facts", async (req, res) => {
  try {
    const { category, random } = req.query as { category?: string; random?: string };

    const orderBy = random === "true" ? sql`RANDOM()` : funFacts.id;

    const approvedOnly = eq(funFacts.approved, true);

    let facts;
    if (category && category !== "all" && VALID_CATEGORIES.has(category)) {
      facts = await db
        .select()
        .from(funFacts)
        .where(and(approvedOnly, eq(funFacts.category, category)))
        .orderBy(orderBy);
    } else {
      facts = await db
        .select()
        .from(funFacts)
        .where(approvedOnly)
        .orderBy(orderBy);
    }

    return res.json(facts);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch fun facts");
    return res.status(500).json({ error: "Failed to fetch fun facts" });
  }
});

export default router;
