import { Router, type IRouter, type Request, type Response } from "express";
import { db, lessons } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/lessons/:id", async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid lesson ID" });
    return;
  }

  try {
    const [lesson] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, id))
      .limit(1);

    if (!lesson || lesson.status !== "active") {
      res.status(404).json({ error: "Lesson not found" });
      return;
    }

    const lessonJson = lesson.fullLessonJson as Record<string, unknown>;
    res.json({
      ...lessonJson,
      lessonId: lesson.id,
      source: lesson.source,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch lesson" });
  }
});

export default router;
