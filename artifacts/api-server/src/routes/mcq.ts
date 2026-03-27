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
import { eq, and, notInArray, inArray, sql } from "drizzle-orm";
import { optionalAuth, authMiddleware } from "../middleware/auth";
import { openai } from "@workspace/integrations-openai-ai-server";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import * as dnsPromises from "node:dns/promises";
import { isIPv4, isIPv6 } from "node:net";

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
  sourceId: z.coerce.number().int().positive().optional(),
});

router.get("/mcq/questions", optionalAuth, async (req, res) => {
  const parsed = QuestionsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }

  const { mode, category, difficulty, excludeIds, limit, sourceId } = parsed.data;
  const n = limit ?? (mode === "challenge" ? 15 : 10);

  if (sourceId && !req.user?.sub) {
    res.status(401).json({ error: "Authentication required to filter by source" });
    return;
  }

  try {
    if (sourceId) {
      const owned = await db
        .select({ id: mcqSources.id })
        .from(mcqSources)
        .where(and(eq(mcqSources.id, sourceId), eq(mcqSources.userId, req.user!.sub)))
        .limit(1);
      if (!owned[0]) {
        res.status(403).json({ error: "Not your source" });
        return;
      }
    }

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

    if (sourceId) {
      conditions.push(eq(mcqQuestions.source, `source:${sourceId}`));
    }

    if (!sourceId) {
      conditions.push(sql`${mcqQuestions.source} NOT LIKE 'source:%'`);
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

function isPrivateIp(ip: string): boolean {
  if (isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    const [a, b] = parts;
    return (
      a === 10 ||
      (a === 172 && b !== undefined && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a === 127 ||
      a === 169 && b === 254 ||
      a === 0 ||
      ip === "255.255.255.255"
    );
  }
  if (isIPv6(ip)) {
    const lower = ip.toLowerCase();
    return (
      lower === "::1" ||
      lower.startsWith("fc") ||
      lower.startsWith("fd") ||
      lower.startsWith("fe80") ||
      lower === "::" ||
      lower.startsWith("::ffff:") // IPv4-mapped
    );
  }
  return true;
}

async function isSafeUrl(rawUrl: string): Promise<{ safe: boolean; reason?: string }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { safe: false, reason: "Invalid URL" };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { safe: false, reason: "Only http and https URLs are supported" };
  }
  const hostname = parsed.hostname;
  if (isIPv4(hostname) || isIPv6(hostname)) {
    if (isPrivateIp(hostname)) {
      return { safe: false, reason: "URL resolves to a private or reserved IP address" };
    }
    return { safe: true };
  }
  try {
    const addresses = await dnsPromises.lookup(hostname, { all: true });
    for (const { address } of addresses) {
      if (isPrivateIp(address)) {
        return { safe: false, reason: "URL resolves to a private or reserved IP address" };
      }
    }
  } catch {
    return { safe: false, reason: "Could not resolve hostname" };
  }
  return { safe: true };
}

const CreateSourceSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(0).max(20000).default(""),
  url: z.string().url().max(2000).optional(),
  category: z.string().max(100).default("custom"),
});

router.post("/mcq/sources", authMiddleware, async (req, res): Promise<void> => {
  const parsed = CreateSourceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  let { title, content, category } = parsed.data;
  const { url } = parsed.data;
  const userId = req.user!.sub;

  if (url && !content.trim()) {
    const safety = await isSafeUrl(url);
    if (!safety.safe) {
      res.status(422).json({ error: safety.reason ?? "URL is not allowed" });
      return;
    }
    try {
      const resp = await fetch(url, {
        headers: { "User-Agent": "PrepMergency/1.0 (educational content scraper)" },
        signal: AbortSignal.timeout(10000),
        redirect: "manual",
      });
      if (resp.status >= 300 && resp.status < 400) {
        res.status(422).json({ error: "URL returned a redirect, which is not allowed for security reasons. Please use the final destination URL." });
        return;
      }
      if (!resp.ok) {
        res.status(422).json({ error: `Could not fetch URL: ${resp.status} ${resp.statusText}` });
        return;
      }
      const html = await resp.text();
      content = html
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s{2,}/g, " ")
        .trim()
        .slice(0, 18000);
    } catch {
      res.status(422).json({ error: "Failed to fetch URL. Please paste the text manually." });
      return;
    }
  }

  if (!content || content.trim().length < 50) {
    res.status(400).json({ error: "Content must be at least 50 characters. Paste text or provide a URL." });
    return;
  }

  const [source] = await db
    .insert(mcqSources)
    .values({ userId, title, content, category, url: url ?? null })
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

  const SYSTEM_PROMPT = `You are an expert educational quiz writer. Given a text passage, generate between 5 and 15 multiple-choice questions that test understanding of the key concepts. Generate more questions for longer or richer texts. Each question must have exactly 4 options (A, B, C, D), one correct answer, and a clear explanation.

Return ONLY a valid JSON array (no surrounding object, no markdown). Each element must have these exact keys:
- questionText (string)
- optionA, optionB, optionC, optionD (string)
- correctAnswer (exactly "A", "B", "C", or "D")
- explanation (string, 1-2 sentences explaining why the answer is correct)
- difficulty (integer: 1=very easy, 2=easy, 3=medium, 4=hard, 5=very hard)

Generate questions at a range of difficulty levels. Ensure the wrong options are plausible but clearly incorrect.`;

  try {
    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 8000,
      system: SYSTEM_PROMPT,
      messages: [
        { role: "user", content: `Source title: "${source[0].title}"\n\nText:\n${source[0].content.slice(0, 10000)}` },
      ],
    });

    const block = message.content[0];
    const raw = block.type === "text" ? block.text.trim() : "[]";
    let questions: unknown[];
    try {
      const jsonStr = raw.startsWith("[") ? raw : raw.replace(/^[^[]*/, "").replace(/[^\]]*$/, "");
      const parsedJson = JSON.parse(jsonStr);
      questions = Array.isArray(parsedJson) ? parsedJson : (parsedJson.questions ?? []);
    } catch {
      res.status(500).json({ error: "AI returned invalid JSON" });
      return;
    }

    const inserted: unknown[] = [];
    const bounded = questions.slice(0, 15);
    for (const q of bounded) {
      const item = q as Record<string, unknown>;
      if (!item.questionText || !item.optionA || !item.correctAnswer) continue;
      const answer = String(item.correctAnswer).toUpperCase().slice(0, 1);
      if (!["A", "B", "C", "D"].includes(answer)) continue;
      const [row] = await db.insert(mcqSourceQuestions).values({
        sourceId: id,
        questionText: String(item.questionText),
        optionA: String(item.optionA),
        optionB: String(item.optionB ?? ""),
        optionC: String(item.optionC ?? ""),
        optionD: String(item.optionD ?? ""),
        correctAnswer: answer,
        explanation: String(item.explanation ?? ""),
        difficulty: Math.min(5, Math.max(1, Number(item.difficulty) || 2)),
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

const EditQuestionSchema = z.object({
  questionText: z.string().min(5).max(1000).optional(),
  optionA: z.string().min(1).max(500).optional(),
  optionB: z.string().min(1).max(500).optional(),
  optionC: z.string().min(1).max(500).optional(),
  optionD: z.string().min(1).max(500).optional(),
  correctAnswer: z.enum(["A", "B", "C", "D"]).optional(),
  explanation: z.string().max(1000).optional(),
  difficulty: z.number().int().min(1).max(5).optional(),
});

router.patch("/mcq/sources/:sourceId/questions/:qid", authMiddleware, async (req, res): Promise<void> => {
  const sourceId = parseInt(req.params.sourceId ?? "0", 10);
  const qid = parseInt(req.params.qid ?? "0", 10);
  const userId = req.user!.sub;
  if (!sourceId || !qid) { res.status(400).json({ error: "Invalid ids" }); return; }

  const parsed = EditQuestionSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid fields" }); return; }

  const source = await db
    .select({ id: mcqSources.id })
    .from(mcqSources)
    .where(and(eq(mcqSources.id, sourceId), eq(mcqSources.userId, userId)))
    .limit(1);

  if (!source[0]) { res.status(403).json({ error: "Forbidden" }); return; }

  const [updated] = await db.update(mcqSourceQuestions)
    .set(parsed.data)
    .where(and(eq(mcqSourceQuestions.id, qid), eq(mcqSourceQuestions.sourceId, sourceId)))
    .returning();

  if (!updated) { res.status(404).json({ error: "Question not found" }); return; }

  res.json(updated);
});

router.post("/mcq/sources/:sourceId/questions/approve-all", authMiddleware, async (req, res): Promise<void> => {
  const sourceId = parseInt(req.params.sourceId ?? "0", 10);
  const userId = req.user!.sub;
  if (!sourceId) { res.status(400).json({ error: "Invalid id" }); return; }

  const source = await db
    .select({ id: mcqSources.id, category: mcqSources.category })
    .from(mcqSources)
    .where(and(eq(mcqSources.id, sourceId), eq(mcqSources.userId, userId)))
    .limit(1);

  if (!source[0]) { res.status(404).json({ error: "Source not found" }); return; }

  const pending = await db
    .select()
    .from(mcqSourceQuestions)
    .where(and(eq(mcqSourceQuestions.sourceId, sourceId), eq(mcqSourceQuestions.status, "pending")));

  if (pending.length === 0) { res.json({ approved: 0 }); return; }

  const ids = pending.map((q) => q.id);

  await db.transaction(async (tx) => {
    for (const q of pending) {
      await tx.insert(mcqQuestions).values({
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
      });
    }
    await tx.update(mcqSourceQuestions)
      .set({ status: "approved" })
      .where(inArray(mcqSourceQuestions.id, ids));
  });

  res.json({ approved: pending.length });
});

const SourceChatSchema = z.object({
  question: z.string().min(1).max(1000),
});

router.post("/mcq/sources/:id/chat", authMiddleware, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id ?? "0", 10);
  const userId = req.user!.sub;
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = SourceChatSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const source = await db
    .select()
    .from(mcqSources)
    .where(and(eq(mcqSources.id, id), eq(mcqSources.userId, userId)))
    .limit(1);

  if (!source[0]) { res.status(404).json({ error: "Source not found" }); return; }

  try {
    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 1024,
      system: `You are a helpful study assistant. Answer questions based ONLY on the provided source text. If the answer cannot be found in the source text, say so clearly. Cite the relevant passage when possible by quoting short excerpts.

Source title: "${source[0].title}"

Source text:
${source[0].content.slice(0, 10000)}`,
      messages: [
        { role: "user", content: parsed.data.question },
      ],
    });

    const block = message.content[0];
    const answer = block.type === "text" ? block.text.trim() : "";
    res.json({ answer, poweredBy: "Claude" });
  } catch (err) {
    req.log.error({ err }, "MCQ source chat failed");
    res.status(500).json({ error: "Failed to generate answer" });
  }
});

export default router;
