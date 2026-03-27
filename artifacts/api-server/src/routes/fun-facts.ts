import { Router } from "express";
import { db } from "@workspace/db";
import { funFacts } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/fun-facts", async (req, res) => {
  try {
    const { category, random } = req.query as { category?: string; random?: string };

    const orderBy = random === "true" ? sql`RANDOM()` : funFacts.id;

    let facts;
    if (category && category !== "all") {
      facts = await db
        .select()
        .from(funFacts)
        .where(eq(funFacts.approved, true) && eq(funFacts.category, category))
        .orderBy(orderBy);
    } else {
      facts = await db
        .select()
        .from(funFacts)
        .where(eq(funFacts.approved, true))
        .orderBy(orderBy);
    }

    return res.json(facts);
  } catch (err) {
    console.error("[fun-facts] GET error:", err);
    return res.status(500).json({ error: "Failed to fetch fun facts" });
  }
});

export default router;
