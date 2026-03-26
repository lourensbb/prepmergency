import { Router, type IRouter, type Request, type Response } from "express";
import { GenerateLessonBody } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";
import { db, lessons, users } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { optionalAuth } from "../middleware/auth";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";

const router: IRouter = Router();

const anonLessonLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `anon:${ipKeyGenerator(req.ip ?? "unknown")}`,
  skip: (req) => !!req.user,
  message: { error: "Too many lesson requests. Please sign in for a free account to continue." },
});

const authLessonLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `auth:${req.user!.sub}`,
  skip: (req) => !req.user,
  message: { error: "Too many lesson requests this hour. Please try again later." },
});

function buildSystemPrompt(): string {
  return `You are a trusted colleague giving emergency advice to a teacher who has no lesson plan and is standing outside a classroom door.

Your job is to generate a structured classroom activity following these rules — NO EXCEPTIONS:

WHAT TO DO:
- Activities must use ONLY paper and pens. Nothing else is acceptable.
- Activities must have three phases: a hook (creates curiosity/urgency), a doing stage, and a sharing/debrief.
- Every activity must include a word-for-word opening script the teacher can read aloud in the first 60 seconds.
- Include one concrete classroom authority tip — a specific action to take in the first 2 minutes.
- Include an extension activity for if learners finish early. Dead time is when classes collapse.
- Treat teenagers as near-adults. Content must be genuinely interesting to a 14-year-old.
- Instructions must be SHORT, BOLD, NUMBERED. Scannable in under 10 seconds. One sentence per step.
- Give learners a ROLE and a VOICE. Debates, storytelling chains, pitching, building arguments.

WHAT NOT TO DO:
- Never use subject-specific content (no maths problems, no grammar exercises, no science topics).
- Never suggest silent reading.
- Never suggest activities that pit learners against each other individually (group collaboration is fine).
- Never require printing, projectors, internet, or any technology.
- Never use politically or religiously sensitive topics. No abortion, religion, politics, or suicide.
- Never write walls of text. No paragraphs in instructions. Short sentences only.
- Never use elementary-style classroom management (clapping patterns, "1-2-3 eyes on me").

Respond with valid JSON only. No markdown, no code fences.`;
}

function buildUserPrompt(timeAvailable: string, classSize: string, classEnergy?: string, gradeLevel?: string): string {
  const sizeDescriptions: Record<string, string> = {
    small: "a small group (under 15 learners) — pair and trio work is easy, very flexible grouping",
    medium: "a medium class (15–30 learners) — standard group sizes of 3–5 work well",
    large: "a large class (30+ learners) — keep grouping structured, use whole-class moments to maintain order",
  };

  const energyDescriptions: Record<string, string> = {
    calm: "calm and settled — learners are focused and ready to concentrate. Choose a structured, quiet, reflective or analytical activity that suits individual or pair work. Avoid high-energy group games or movement.",
    normal: "typical classroom energy — a mix of engagement and distraction. Choose a well-paced activity with clear structure that draws learners in. Standard group sizes and pacing work well.",
    high: "high energy — learners are restless, possibly post-break or wound up. Channel the energy productively with movement, debate, competitive challenge, or fast-paced storytelling. Avoid long silent or solo tasks.",
  };

  const gradeLevelDescriptions: Record<string, string> = {
    primary: "Primary school (ages 5–12) — keep language simple, use imaginative play elements, short attention spans, lots of movement and concrete thinking.",
    middle: "Middle school (ages 11–14) — bridge between concrete and abstract thinking, peer validation is important, works well with group roles and light competition.",
    secondary: "Secondary school (ages 14–18) — treat as near-adults, use real-world stakes, debate-style framing, and abstract reasoning. Content must be genuinely interesting to teenagers.",
  };

  const energyLine = classEnergy && energyDescriptions[classEnergy]
    ? `\nClass energy: ${energyDescriptions[classEnergy]}`
    : "";

  const gradeLine = gradeLevel && gradeLevelDescriptions[gradeLevel]
    ? `\nGrade level: ${gradeLevelDescriptions[gradeLevel]}`
    : "\nGrade level: Secondary school (ages 14–18) — treat as near-adults.";

  return `Create a ${timeAvailable}-minute emergency classroom activity.
Class size: ${sizeDescriptions[classSize] ?? "a typical secondary school class"}.${energyLine}${gradeLine}

Return a JSON object with EXACTLY this structure:
{
  "title": "Short catchy activity name (max 5 words)",
  "category": "one of: Debate | Storytelling | Logic | Life Skills | Drawing | Group Game",
  "materialsNeeded": "Paper and pens. Nothing else.",
  "learningOutcome": "Learners will practise [specific skill in plain English]. One sentence.",
  "wordOfTheDay": "oneword",
  "openingScript": "Word-for-word script the teacher reads aloud to hook the class. First 60 seconds. Dramatic, direct, intriguing. 3-5 sentences. No teacher preparation needed — just read it out.",
  "authorityTip": "One specific action to take in the first 2 minutes to establish presence. Concrete and behavioural.",
  "teacherInstructions": [
    "Step 1: one sentence. Specific action.",
    "Step 2: one sentence. Specific action."
  ],
  "timingBreakdown": [
    { "duration": "X min", "phase": "Hook", "activity": "What happens" },
    { "duration": "X min", "phase": "Main Activity", "activity": "What happens" },
    { "duration": "X min", "phase": "Sharing", "activity": "What happens" },
    { "duration": "X min", "phase": "Debrief", "activity": "What happens" }
  ],
  "supportVariant": "Simpler version: one or two sentences describing reduced steps or sentence starters for learners who need more support.",
  "standardVariant": "Default version: one sentence describing who this suits and what makes it work.",
  "extensionVariant": "Higher-order challenge: one or two sentences of stretch activity for learners who finish early or need more.",
  "closingRitual": "Show your rating out of 5 on your fingers.",
  "learnerOutput": "One sentence: what learners produce or do by the end.",
  "extension": "One or two sentences: what to do if they finish early. Specific and immediate.",
  "whyItWorks": "Two sentences max. Why this works for this class size and time. Pedagogical principle, not marketing."
}

Requirements:
- teacherInstructions: 5-7 steps maximum. One sentence each.
- timingBreakdown: 3-5 phases totalling exactly ${timeAvailable} minutes.
- closingRitual: ALWAYS exactly the string "Show your rating out of 5 on your fingers." — never change this.
- wordOfTheDay: a single vocabulary word that fits the activity theme.
- learningOutcome: must start with "Learners will practise".
- Content must work for ANY secondary school age group (11-18).
- No subject knowledge required from teacher or students.`;
}

async function generateWithAI(timeAvailable: string, classSize: string, classEnergy?: string, gradeLevel?: string) {
  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 4096,
    messages: [
      { role: "system", content: buildSystemPrompt() },
      { role: "user", content: buildUserPrompt(timeAvailable, classSize, classEnergy, gradeLevel) },
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from AI");
  return JSON.parse(content);
}

async function persistLesson(
  lessonPlan: Record<string, unknown>,
  timeAvailable: string,
  classSize: string,
  authorUserId?: string,
): Promise<number | undefined> {
  try {
    const [inserted] = await db.insert(lessons).values({
      title: String(lessonPlan.title ?? "Untitled"),
      category: String(lessonPlan.category ?? ""),
      source: "ai",
      authorUserId: authorUserId ?? null,
      fullLessonJson: lessonPlan,
      status: "active",
      timeAvailable,
      classSize,
    }).returning({ id: lessons.id });
    return inserted?.id;
  } catch (err) {
    console.error("Failed to persist lesson to DB:", err);
    return undefined;
  }
}

router.post("/generate-lesson", optionalAuth, anonLessonLimiter, authLessonLimiter, async (req: Request, res: Response): Promise<void> => {
  const parsed = GenerateLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { timeAvailable, classSize, classEnergy } = parsed.data;
  const gradeLevel = typeof req.body.gradeLevel === "string" ? req.body.gradeLevel : undefined;
  const userId = req.user?.sub;
  let userIsPro = false;

  if (userId) {
    const [userData] = await db
      .select({ freeUsageCount: users.freeUsageCount, bonusCredits: users.bonusCredits, isPro: users.isPro })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (userData) {
      userIsPro = userData.isPro;
      if (!userData.isPro) {
        const limit = 5 + userData.bonusCredits;
        if (userData.freeUsageCount >= limit) {
          res.status(403).json({ error: "quota_exceeded", limit, used: userData.freeUsageCount });
          return;
        }
      }
    }
  }

  try {
    const lessonPlan = await generateWithAI(timeAvailable, classSize, classEnergy, gradeLevel);
    const lessonId = await persistLesson(lessonPlan, timeAvailable, classSize, userId);

    if (userId && !userIsPro) {
      try {
        await db.update(users)
          .set({ freeUsageCount: sql`${users.freeUsageCount} + 1`, lastActiveAt: new Date() })
          .where(eq(users.id, userId));
      } catch (updateErr) {
        req.log.warn({ updateErr, userId }, "Failed to increment freeUsageCount — quota may be stale");
      }
    }

    res.json({ ...lessonPlan, lessonId });
  } catch (err) {
    req.log.error({ err }, "Error generating lesson");
    res.status(500).json({ error: "Failed to generate lesson" });
  }
});

router.post("/chaos-lesson", optionalAuth, anonLessonLimiter, authLessonLimiter, async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.sub;

  try {
    const lessonPlan = await generateWithAI("30", "medium");
    const lessonId = await persistLesson(lessonPlan, "30", "medium", userId);
    res.json({ ...lessonPlan, lessonId });
  } catch (err) {
    req.log.error({ err }, "Error generating chaos lesson");
    res.status(500).json({ error: "Failed to generate lesson" });
  }
});

export default router;
