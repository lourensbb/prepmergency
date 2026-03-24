import { Router, type IRouter, type Request, type Response } from "express";
import { db, lessons } from "@workspace/db";
import { eq, and, desc, count } from "drizzle-orm";
import { z } from "zod";
import { optionalAuth } from "../middleware/auth";

const router: IRouter = Router();

const SubmitLessonBody = z.object({
  title: z.string().min(1).max(200),
  category: z.string().min(1).max(100),
  timeAvailable: z.enum(["10", "20", "30", "45"]),
  classSize: z.enum(["small", "medium", "large"]),
  instructions: z.string().min(1).max(5000),
});

const DEFAULT_CATEGORIES = ["Debate", "Storytelling", "Logic", "Life Skills", "Drawing", "Group Game"];

router.get("/lessons/categories", async (_req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db
      .selectDistinct({ category: lessons.category })
      .from(lessons)
      .where(eq(lessons.status, "active"))
      .orderBy(lessons.category);

    const dbCategories = rows.map(r => r.category);
    const merged = Array.from(new Set([...DEFAULT_CATEGORIES, ...dbCategories])).sort((a, b) => {
      const ai = DEFAULT_CATEGORIES.indexOf(a);
      const bi = DEFAULT_CATEGORIES.indexOf(b);
      if (ai !== -1 && bi !== -1) return ai - bi;
      if (ai !== -1) return -1;
      if (bi !== -1) return 1;
      return a.localeCompare(b);
    });

    res.json({ categories: merged });
  } catch (err) {
    res.json({ categories: DEFAULT_CATEGORIES });
  }
});

router.get("/lessons", optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const category = req.query.category as string | undefined;
    const source = req.query.source as string | undefined;
    const mine = req.query.mine === "true";
    const limit = Math.min(parseInt(req.query.limit as string ?? "50"), 100);
    const offset = parseInt(req.query.offset as string ?? "0") || 0;

    const userId = req.user?.sub;

    const conditions = [];

    if (category) {
      conditions.push(eq(lessons.category, category));
    }
    if (source === "ai" || source === "community") {
      conditions.push(eq(lessons.source, source));
    }
    if (mine && userId) {
      conditions.push(eq(lessons.authorUserId, userId));
    }

    conditions.push(eq(lessons.status, "active"));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, countRows] = await Promise.all([
      db.select().from(lessons).where(where).orderBy(desc(lessons.generatedAt)).limit(limit).offset(offset),
      db.select({ count: count() }).from(lessons).where(where),
    ]);

    res.json({ lessons: rows, total: countRows[0]?.count ?? 0 });
  } catch (err) {
    req.log.error({ err }, "Error fetching lessons");
    res.status(500).json({ error: "Failed to fetch lessons" });
  }
});

router.get("/lessons/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid lesson ID" });
      return;
    }

    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id)).limit(1);

    if (!lesson) {
      res.status(404).json({ error: "Lesson not found" });
      return;
    }

    res.json(lesson);
  } catch (err) {
    req.log.error({ err }, "Error fetching lesson");
    res.status(500).json({ error: "Failed to fetch lesson" });
  }
});

router.post("/lessons", optionalAuth, async (req: Request, res: Response): Promise<void> => {
  const parsed = SubmitLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const userId = req.user?.sub;
  const { title, category, timeAvailable, classSize, instructions } = parsed.data;

  try {
    const fullLessonJson = {
      title,
      category,
      timeAvailable,
      classSize,
      instructions,
      teacherInstructions: instructions.split("\n").filter(Boolean),
      timingBreakdown: [],
      materialsNeeded: "Paper and pens.",
      learningOutcome: "Learners will practise the skills described in the instructions.",
      wordOfTheDay: "",
      openingScript: "",
      authorityTip: "",
      supportVariant: "",
      standardVariant: instructions,
      extensionVariant: "",
      closingRitual: "Show your rating out of 5 on your fingers.",
      learnerOutput: "",
      extension: "",
      whyItWorks: "",
    };

    const [inserted] = await db.insert(lessons).values({
      title,
      category,
      source: "community",
      authorUserId: userId ?? null,
      fullLessonJson,
      status: "active",
      timeAvailable,
      classSize,
      instructions,
    }).returning();

    res.status(201).json(inserted);
  } catch (err) {
    req.log.error({ err }, "Error submitting community lesson");
    res.status(500).json({ error: "Failed to submit lesson" });
  }
});

export default router;
