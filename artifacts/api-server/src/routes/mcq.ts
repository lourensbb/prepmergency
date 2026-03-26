import { Router, type IRouter } from "express";
import { z } from "zod/v4";
import { db } from "@workspace/db";
import {
  mcqQuestions,
  mcqAttempts,
  mcqUserStats,
  mcqCategoryPerformance,
  mcqSources,
  mcqSourceQuestions,
} from "@workspace/db";
import { eq, and, notInArray, sql } from "drizzle-orm";
import { optionalAuth, authMiddleware } from "../middleware/auth";
import { openai } from "@workspace/integrations-openai-ai-server";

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

  const userId = req.user?.sub ?? null;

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

/* ─────────── MCQ SOURCES (NotebookLM-style) ─────────── */

const CreateSourceSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(50).max(20000),
  category: z.string().max(100).default("custom"),
});

router.post("/mcq/sources", authMiddleware, async (req, res): Promise<void> => {
  const parsed = CreateSourceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const { title, content, category } = parsed.data;
  const userId = req.user!.sub;

  const [source] = await db
    .insert(mcqSources)
    .values({ userId, title, content, category })
    .returning();

  res.status(201).json(source);
});

router.get("/mcq/sources", authMiddleware, async (req, res): Promise<void> => {
  const userId = req.user!.sub;
  const sources = await db
    .select()
    .from(mcqSources)
    .where(eq(mcqSources.userId, userId))
    .orderBy(mcqSources.createdAt);
  res.json({ sources });
});

router.delete("/mcq/sources/:id", authMiddleware, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id ?? "0", 10);
  const userId = req.user!.sub;
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(mcqSources).where(and(eq(mcqSources.id, id), eq(mcqSources.userId, userId)));
  res.json({ ok: true });
});

router.post("/mcq/sources/:id/generate", authMiddleware, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id ?? "0", 10);
  const userId = req.user!.sub;
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }

  const source = await db
    .select()
    .from(mcqSources)
    .where(and(eq(mcqSources.id, id), eq(mcqSources.userId, userId)))
    .limit(1);

  if (!source[0]) { res.status(404).json({ error: "Source not found" }); return; }

  const SYSTEM_PROMPT = `You are an expert educational quiz writer. Given a text passage, generate 5 multiple-choice questions that test understanding of the key concepts. Each question must have exactly 4 options (A, B, C, D), one correct answer, and a clear explanation.

Respond with ONLY a JSON array of questions. Each question object must have these exact keys:
- questionText (string)
- optionA, optionB, optionC, optionD (string)
- correctAnswer (exactly "A", "B", "C", or "D")
- explanation (string, 1-2 sentences)
- difficulty (integer: 1=very easy, 2=easy, 3=medium, 4=hard, 5=very hard)

Generate questions at a range of difficulty levels. Ensure the wrong options are plausible but clearly incorrect.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Source title: "${source[0].title}"\n\nText:\n${source[0].content.slice(0, 8000)}` },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    let questions: unknown[];
    try {
      const parsed = JSON.parse(raw);
      questions = Array.isArray(parsed) ? parsed : (parsed.questions ?? []);
    } catch {
      res.status(500).json({ error: "AI returned invalid JSON" });
      return;
    }

    const inserted: unknown[] = [];
    for (const q of questions) {
      const item = q as Record<string, unknown>;
      if (!item.questionText || !item.optionA || !item.correctAnswer) continue;
      const [row] = await db.insert(mcqSourceQuestions).values({
        sourceId: id,
        questionText: String(item.questionText),
        optionA: String(item.optionA),
        optionB: String(item.optionB),
        optionC: String(item.optionC),
        optionD: String(item.optionD),
        correctAnswer: String(item.correctAnswer).toUpperCase().slice(0, 1),
        explanation: String(item.explanation ?? ""),
        difficulty: Number(item.difficulty) || 2,
        category: source[0].category,
        status: "pending",
      }).returning();
      inserted.push(row);
    }

    await db.update(mcqSources)
      .set({ questionCount: sql`question_count + ${inserted.length}` })
      .where(eq(mcqSources.id, id));

    res.json({ generated: inserted.length, questions: inserted });
  } catch (err) {
    req.log.error({ err }, "MCQ source generate failed");
    res.status(500).json({ error: "Failed to generate questions" });
  }
});

router.get("/mcq/sources/:id/questions", authMiddleware, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id ?? "0", 10);
  const userId = req.user!.sub;
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }

  const source = await db
    .select({ id: mcqSources.id })
    .from(mcqSources)
    .where(and(eq(mcqSources.id, id), eq(mcqSources.userId, userId)))
    .limit(1);

  if (!source[0]) { res.status(404).json({ error: "Source not found" }); return; }

  const questions = await db
    .select()
    .from(mcqSourceQuestions)
    .where(and(eq(mcqSourceQuestions.sourceId, id), eq(mcqSourceQuestions.status, "pending")))
    .orderBy(mcqSourceQuestions.createdAt);

  res.json({ questions });
});

router.post("/mcq/sources/:sourceId/questions/:qid/approve", authMiddleware, async (req, res): Promise<void> => {
  const sourceId = parseInt(req.params.sourceId ?? "0", 10);
  const qid = parseInt(req.params.qid ?? "0", 10);
  const userId = req.user!.sub;
  if (!sourceId || !qid) { res.status(400).json({ error: "Invalid ids" }); return; }

  const source = await db
    .select({ id: mcqSources.id, category: mcqSources.category })
    .from(mcqSources)
    .where(and(eq(mcqSources.id, sourceId), eq(mcqSources.userId, userId)))
    .limit(1);

  if (!source[0]) { res.status(404).json({ error: "Source not found" }); return; }

  const pending = await db
    .select()
    .from(mcqSourceQuestions)
    .where(and(eq(mcqSourceQuestions.id, qid), eq(mcqSourceQuestions.sourceId, sourceId)))
    .limit(1);

  if (!pending[0]) { res.status(404).json({ error: "Question not found" }); return; }

  const q = pending[0];
  const [promoted] = await db.insert(mcqQuestions).values({
    questionText: q.questionText,
    optionA: q.optionA,
    optionB: q.optionB,
    optionC: q.optionC,
    optionD: q.optionD,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    difficulty: q.difficulty,
    category: q.category,
    source: `source:${sourceId}`,
    cognitiveSkill: "comprehension",
    timeEstimateSecs: 30,
  }).returning();

  await db.update(mcqSourceQuestions)
    .set({ status: "approved" })
    .where(eq(mcqSourceQuestions.id, qid));

  res.json({ promoted });
});

router.delete("/mcq/sources/:sourceId/questions/:qid", authMiddleware, async (req, res): Promise<void> => {
  const sourceId = parseInt(req.params.sourceId ?? "0", 10);
  const qid = parseInt(req.params.qid ?? "0", 10);
  const userId = req.user!.sub;
  if (!sourceId || !qid) { res.status(400).json({ error: "Invalid ids" }); return; }

  const source = await db
    .select({ id: mcqSources.id })
    .from(mcqSources)
    .where(and(eq(mcqSources.id, sourceId), eq(mcqSources.userId, userId)))
    .limit(1);

  if (!source[0]) { res.status(404).json({ error: "Forbidden" }); return; }

  await db.update(mcqSourceQuestions)
    .set({ status: "rejected" })
    .where(eq(mcqSourceQuestions.id, qid));

  res.json({ ok: true });
});

export default router;
