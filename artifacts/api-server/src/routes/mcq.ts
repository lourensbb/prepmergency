import { Router, type IRouter } from "express";
import { z } from "zod/v4";
import { db } from "@workspace/db";
import {
  mcqQuestions,
  mcqAttempts,
  mcqUserStats,
  mcqCategoryPerformance,
} from "@workspace/db";
import { eq, and, notInArray, sql } from "drizzle-orm";
import { optionalAuth, authMiddleware } from "../middleware/auth";

const router: IRouter = Router();

router.get("/mcq/categories", async (req, res) => {
  try {
    const rows = await db
      .selectDistinct({ category: mcqQuestions.category })
      .from(mcqQuestions)
      .orderBy(mcqQuestions.category);
    res.json({ categories: rows.map((r) => r.category) });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch MCQ categories");
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

const QuestionsQuerySchema = z.object({
  mode: z.enum(["quick", "challenge"]).default("quick"),
  category: z.string().optional(),
  difficulty: z.coerce.number().int().min(1).max(5).optional(),
  excludeIds: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(20).optional(),
});

router.get("/mcq/questions", optionalAuth, async (req, res) => {
  const parsed = QuestionsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }

  const { mode, category, difficulty, excludeIds, limit } = parsed.data;
  const n = limit ?? (mode === "challenge" ? 15 : 10);

  try {
    let whereClause = undefined;
    const conditions = [];

    if (category) conditions.push(eq(mcqQuestions.category, category));
    if (difficulty) conditions.push(eq(mcqQuestions.difficulty, difficulty));

    if (excludeIds) {
      const ids = excludeIds
        .split(",")
        .map(Number)
        .filter((id) => !isNaN(id) && id > 0);
      if (ids.length > 0) {
        conditions.push(notInArray(mcqQuestions.id, ids));
      }
    }

    if (conditions.length === 1) whereClause = conditions[0];
    else if (conditions.length > 1) whereClause = and(...(conditions as Parameters<typeof and>));

    const questions = await db
      .select()
      .from(mcqQuestions)
      .where(whereClause)
      .orderBy(sql`RANDOM()`)
      .limit(n);

    res.json({ questions, total: questions.length });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch MCQ questions");
    res.status(500).json({ error: "Failed to fetch questions" });
  }
});

const AttemptBodySchema = z.object({
  questionId: z.number().int().positive(),
  selectedAnswer: z.string().min(1).max(1),
  isCorrect: z.boolean(),
  timeTakenMs: z.number().int().min(0).optional(),
});

router.post("/mcq/attempts", optionalAuth, async (req, res) => {
  const parsed = AttemptBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const userId = req.user?.sub;
  if (!userId) {
    res.status(201).json({ saved: false });
    return;
  }

  try {
    const [attempt] = await db
      .insert(mcqAttempts)
      .values({
        userId,
        questionId: parsed.data.questionId,
        selectedAnswer: parsed.data.selectedAnswer,
        isCorrect: parsed.data.isCorrect,
        timeTakenMs: parsed.data.timeTakenMs ?? null,
      })
      .returning();

    res.status(201).json({ saved: true, id: attempt.id });
  } catch (err) {
    req.log.error({ err }, "Failed to save MCQ attempt");
    res.status(500).json({ error: "Failed to save attempt" });
  }
});

const StatsBodySchema = z.object({
  xpEarned: z.number().int().min(0),
  categoryResults: z.array(
    z.object({
      category: z.string(),
      correct: z.number().int().min(0),
      total: z.number().int().min(1),
    })
  ),
});

router.post("/mcq/stats", authMiddleware, async (req, res) => {
  const parsed = StatsBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const userId = req.user!.sub;
  const { xpEarned, categoryResults } = parsed.data;

  try {
    const existing = await db
      .select()
      .from(mcqUserStats)
      .where(eq(mcqUserStats.userId, userId))
      .limit(1);

    let newXp: number;
    let newLevel: number;
    let newStreak: number;

    if (existing.length === 0) {
      newXp = xpEarned;
      newLevel = Math.floor(newXp / 100) + 1;
      newStreak = 1;
      await db.insert(mcqUserStats).values({
        userId,
        xp: newXp,
        level: newLevel,
        streak: newStreak,
        lastActiveAt: new Date(),
      });
    } else {
      const stats = existing[0];
      newXp = stats.xp + xpEarned;
      newLevel = Math.floor(newXp / 100) + 1;
      newStreak = stats.streak + 1;
      await db
        .update(mcqUserStats)
        .set({ xp: newXp, level: newLevel, streak: newStreak, lastActiveAt: new Date() })
        .where(eq(mcqUserStats.userId, userId));
    }

    for (const { category, correct, total } of categoryResults) {
      const existingPerf = await db
        .select()
        .from(mcqCategoryPerformance)
        .where(
          and(
            eq(mcqCategoryPerformance.userId, userId),
            eq(mcqCategoryPerformance.category, category)
          )
        )
        .limit(1);

      if (existingPerf.length === 0) {
        await db.insert(mcqCategoryPerformance).values({
          userId,
          category,
          totalAttempts: total,
          correctCount: correct,
          lastAttemptedAt: new Date(),
        });
      } else {
        await db
          .update(mcqCategoryPerformance)
          .set({
            totalAttempts: existingPerf[0].totalAttempts + total,
            correctCount: existingPerf[0].correctCount + correct,
            lastAttemptedAt: new Date(),
          })
          .where(
            and(
              eq(mcqCategoryPerformance.userId, userId),
              eq(mcqCategoryPerformance.category, category)
            )
          );
      }
    }

    res.json({ xp: newXp, level: newLevel, streak: newStreak });
  } catch (err) {
    req.log.error({ err }, "Failed to update MCQ stats");
    res.status(500).json({ error: "Failed to update stats" });
  }
});

export default router;
