import { Router, type IRouter, type Request, type Response } from "express";
import { db, appReviews, appComments } from "@workspace/db";
import { eq, avg, count, desc } from "drizzle-orm";
import { authMiddleware, optionalAuth } from "../middleware/auth";
import { z } from "zod";

const router: IRouter = Router();

const ADMIN_SECRET = process.env.ADMIN_SECRET;

const SEED_COMMENTS = [
  "Your app saved my career this week!",
  "Well done and keep up the good work.",
  "I used this when the projector died. Absolute lifesaver.",
  "Finally something built for teachers by someone who gets it.",
  "Used it three times already this term. Worth every cent.",
];

router.post("/reviews", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const { rating } = req.body;
  if (!rating || typeof rating !== "number" || rating < 1 || rating > 5) {
    res.status(400).json({ error: "Rating must be 1–5" });
    return;
  }
  try {
    await db.insert(appReviews).values({ userId: req.user!.sub, rating });
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Failed to save review" });
  }
});

router.get("/reviews/summary", async (_req: Request, res: Response): Promise<void> => {
  try {
    const [result] = await db
      .select({ avg: avg(appReviews.rating), total: count(appReviews.id) })
      .from(appReviews);
    res.json({
      averageRating: result?.avg ? parseFloat(Number(result.avg).toFixed(1)) : null,
      totalCount: result?.total ?? 0,
    });
  } catch {
    res.json({ averageRating: null, totalCount: 0 });
  }
});

router.post("/comments", optionalAuth, async (req: Request, res: Response): Promise<void> => {
  const parsed = z.object({ content: z.string().min(3).max(500) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Comment must be 3–500 characters" });
    return;
  }
  try {
    await db.insert(appComments).values({
      userId: req.user?.sub ?? null,
      content: parsed.data.content,
      status: "pending",
    });
    res.json({ ok: true, message: "Thanks! Your comment is awaiting approval." });
  } catch {
    res.status(500).json({ error: "Failed to save comment" });
  }
});

router.get("/comments/approved", async (_req: Request, res: Response): Promise<void> => {
  try {
    const rows = await db
      .select({ id: appComments.id, content: appComments.content, createdAt: appComments.createdAt })
      .from(appComments)
      .where(eq(appComments.status, "approved"))
      .orderBy(desc(appComments.createdAt))
      .limit(20);

    if (rows.length === 0) {
      const seeded = SEED_COMMENTS.map((content, i) => ({ id: -(i + 1), content, createdAt: new Date() }));
      res.json(seeded);
      return;
    }

    res.json(rows);
  } catch {
    const seeded = SEED_COMMENTS.map((content, i) => ({ id: -(i + 1), content, createdAt: new Date() }));
    res.json(seeded);
  }
});

router.post("/admin/comments/:id/approve", async (req: Request, res: Response): Promise<void> => {
  const adminHeader = req.headers["x-admin-secret"] as string;
  if (!ADMIN_SECRET || adminHeader !== ADMIN_SECRET) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  try {
    await db.update(appComments).set({ status: "approved" }).where(eq(appComments.id, id));
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Failed to approve" });
  }
});

export default router;
