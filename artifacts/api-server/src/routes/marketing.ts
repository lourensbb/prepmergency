import { Router, type IRouter, type Request, type Response } from "express";
import { db, waitlist, users, lessonLogs, payments } from "@workspace/db";
import { count, eq } from "drizzle-orm";
import { z } from "zod";
import { subscribeToKit } from "../lib/kitcom";

const router: IRouter = Router();

const WaitlistBody = z.object({
  email: z.string().email("Please enter a valid email address").toLowerCase(),
  source: z.string().max(50).optional().default("home"),
});

router.post("/waitlist", async (req: Request, res: Response): Promise<void> => {
  const parse = WaitlistBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: parse.error.issues[0]?.message ?? "Invalid email" });
    return;
  }

  const { email, source } = parse.data;

  try {
    await db.insert(waitlist).values({ email, source }).onConflictDoNothing();
    const [wl] = await db.select({ count: count() }).from(waitlist);
    const waitlistCount = wl?.count ?? 0;

    subscribeToKit(email, "", false).catch(() => {});

    res.json({ success: true, message: "You're on the list! We'll be in touch.", waitlistCount });
  } catch {
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

router.get("/stats", async (_req: Request, res: Response): Promise<void> => {
  try {
    const [userCount] = await db.select({ count: count() }).from(users);
    const [waitlistCount] = await db.select({ count: count() }).from(waitlist);
    const [lessonCount] = await db.select({ count: count() }).from(lessonLogs);
    const [salesCount] = await db.select({ count: count() }).from(payments).where(eq(payments.isComplete, true));
    const teacherCount = (userCount?.count ?? 0) + (waitlistCount?.count ?? 0);
    const lessonsGenerated = lessonCount?.count ?? 0;
    const proSalesCount = salesCount?.count ?? 0;
    res.json({
      teacherCount,
      lessonsGenerated,
      waitlistCount: waitlistCount?.count ?? 0,
      salesCount: proSalesCount,
    });
  } catch {
    res.status(500).json({ teacherCount: 0, lessonsGenerated: 0, waitlistCount: 0, salesCount: 0 });
  }
});

export default router;
