import { Router, type IRouter, type Request, type Response } from "express";
import { db, lessons, communityVotes } from "@workspace/db";
import { eq, and, desc, count, gte, sql } from "drizzle-orm";
import { optionalAuth, authMiddleware } from "../middleware/auth";

const router: IRouter = Router();

router.get("/community/trending", optionalAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.sub;
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const voteCounts = db
      .select({
        lessonId: communityVotes.lessonId,
        voteCount: count(communityVotes.id).as("vote_count"),
      })
      .from(communityVotes)
      .where(gte(communityVotes.createdAt, weekAgo))
      .groupBy(communityVotes.lessonId)
      .as("vote_counts");

    const trending = await db
      .select({
        id: lessons.id,
        title: lessons.title,
        category: lessons.category,
        source: lessons.source,
        generatedAt: lessons.generatedAt,
        status: lessons.status,
        timeAvailable: lessons.timeAvailable,
        classSize: lessons.classSize,
        instructions: lessons.instructions,
        fullLessonJson: lessons.fullLessonJson,
        voteCount: sql<number>`coalesce(${voteCounts.voteCount}, 0)`,
      })
      .from(lessons)
      .leftJoin(voteCounts, eq(lessons.id, voteCounts.lessonId))
      .where(eq(lessons.status, "active"))
      .orderBy(desc(sql`coalesce(${voteCounts.voteCount}, 0)`), desc(lessons.generatedAt))
      .limit(3);

    const recommended = await db
      .select({
        id: lessons.id,
        title: lessons.title,
        category: lessons.category,
        source: lessons.source,
        generatedAt: lessons.generatedAt,
        status: lessons.status,
        timeAvailable: lessons.timeAvailable,
        classSize: lessons.classSize,
        instructions: lessons.instructions,
        fullLessonJson: lessons.fullLessonJson,
        voteCount: sql<number>`coalesce(${voteCounts.voteCount}, 0)`,
      })
      .from(lessons)
      .leftJoin(voteCounts, eq(lessons.id, voteCounts.lessonId))
      .where(and(eq(lessons.status, "active"), eq(lessons.source, "community")))
      .orderBy(desc(lessons.generatedAt))
      .limit(5);

    let userVotes: number[] = [];
    if (userId) {
      const votes = await db
        .select({ lessonId: communityVotes.lessonId })
        .from(communityVotes)
        .where(eq(communityVotes.userId, userId));
      userVotes = votes.map(v => v.lessonId);
    }

    const skoolUrl = process.env.SKOOL_COMMUNITY_URL ?? "https://skool.com";

    res.json({
      trending,
      recommended,
      userVotes,
      skoolUrl,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching community trending");
    res.status(500).json({ error: "Failed to fetch community data" });
  }
});

router.post("/community/votes/:lessonId", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const lessonId = parseInt(req.params.lessonId);
    if (isNaN(lessonId)) {
      res.status(400).json({ error: "Invalid lesson ID" });
      return;
    }

    const userId = req.user!.sub;

    const [existing] = await db
      .select()
      .from(communityVotes)
      .where(and(eq(communityVotes.userId, userId), eq(communityVotes.lessonId, lessonId)))
      .limit(1);

    if (existing) {
      await db
        .delete(communityVotes)
        .where(and(eq(communityVotes.userId, userId), eq(communityVotes.lessonId, lessonId)));
      res.json({ voted: false, lessonId });
    } else {
      await db.insert(communityVotes).values({ userId, lessonId });
      res.json({ voted: true, lessonId });
    }
  } catch (err) {
    req.log.error({ err }, "Error toggling vote");
    res.status(500).json({ error: "Failed to toggle vote" });
  }
});

export default router;
