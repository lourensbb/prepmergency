import { Router, type IRouter } from "express";
import { z } from "zod/v4";
import { randomUUID } from "crypto";
import { db, lessonLogs, users } from "@workspace/db";
import { eq, desc, avg, count, sql } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";

const router: IRouter = Router();

const CreateLogBody = z.object({
  lessonId: z.string().min(1),
  lessonTitle: z.string().min(1),
  usedAt: z.string().datetime(),
  starRating: z.number().int().min(1).max(5),
  reviewText: z.string().max(280).optional(),
  recommended: z.boolean().optional(),
});

router.post("/lesson-logs", authMiddleware, async (req, res) => {
  const parsed = CreateLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { lessonId, lessonTitle, usedAt, starRating, reviewText, recommended } = parsed.data;
  const userId = req.user!.sub;

  try {
    const [log] = await db.insert(lessonLogs).values({
      id: randomUUID(),
      userId,
      lessonId,
      lessonTitle,
      usedAt: new Date(usedAt),
      starRating,
      reviewText: reviewText ?? null,
      recommended: recommended ?? false,
    }).returning();

    res.status(201).json(log);
  } catch (err) {
    req.log.error({ err }, "Error creating lesson log");
    res.status(500).json({ error: "Failed to create lesson log" });
  }
});

router.get("/lesson-logs/my", authMiddleware, async (req, res) => {
  const userId = req.user!.sub;

  try {
    const logs = await db
      .select()
      .from(lessonLogs)
      .where(eq(lessonLogs.userId, userId))
      .orderBy(desc(lessonLogs.usedAt));

    res.json(logs);
  } catch (err) {
    req.log.error({ err }, "Error fetching lesson logs");
    res.status(500).json({ error: "Failed to fetch lesson logs" });
  }
});

router.get("/lessons/:lessonId/rating", async (req, res) => {
  const { lessonId } = req.params;

  try {
    const [result] = await db
      .select({
        averageRating: avg(lessonLogs.starRating),
        totalLogs: count(lessonLogs.id),
      })
      .from(lessonLogs)
      .where(eq(lessonLogs.lessonId, lessonId));

    res.json({
      lessonId,
      averageRating: result?.averageRating ? parseFloat(result.averageRating as string) : null,
      totalLogs: result?.totalLogs ?? 0,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching lesson rating");
    res.status(500).json({ error: "Failed to fetch lesson rating" });
  }
});

export default router;
