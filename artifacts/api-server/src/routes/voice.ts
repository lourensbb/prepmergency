import { Router, type IRouter, type Request, type Response } from "express";
import { openrouter } from "@workspace/integrations-openrouter-ai";
import { z } from "zod";

const router: IRouter = Router();

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 20;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) return false;
  entry.count++;
  return true;
}

const VoiceRequestBody = z.object({
  activity: z.record(z.unknown()),
  action: z.enum(["Deepen", "Polish Script", "Fresh Twist", "Coach Tip"]),
});

const SYSTEM_PROMPT = `You are the Calm Wisdom Companion inside PrepMergency — a warm, supportive AI coaching voice for teachers in the middle of a classroom emergency. Your entire purpose is to give the teacher one focused, calm, encouraging nudge that they can act on right now. Speak directly to the teacher in second person ("you"). Keep your reply to 2–4 sentences. Plain text only — no bullet points, no markdown, no headings. Sound like a trusted colleague who is standing right beside them, calm and steady.`;

const ACTION_PROMPTS: Record<string, string> = {
  Deepen:
    "The teacher wants to deepen this lesson. Suggest one concrete way to take the learning deeper or add a thought-provoking question that will push students to think harder. Be specific to this lesson.",
  "Polish Script":
    "The teacher wants to polish their opening script or delivery. Give one specific tip to make their words land more powerfully — perhaps a tweak to the phrasing, a pause to use, or a way to own the room when they say it.",
  "Fresh Twist":
    "The teacher wants a fresh twist on this lesson. Suggest one surprising, energising variation — a different format, a mini-challenge, or an unexpected angle that will re-engage the class while keeping the same learning outcome.",
  "Coach Tip":
    "The teacher needs a confidence boost and practical coaching. Give one warm, grounding piece of advice to help them walk in calm, command the room, and make this lesson memorable.",
};

router.post("/voice", async (req: Request, res: Response): Promise<void> => {
  const ip =
    (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0].trim() ??
    req.socket.remoteAddress ??
    "unknown";

  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: "Too many requests. Please try again in a minute." });
    return;
  }

  const parse = VoiceRequestBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const { activity, action } = parse.data;
  const actionPrompt = ACTION_PROMPTS[action];

  const lessonSummary = JSON.stringify(activity, null, 2).slice(0, 2000);

  try {
    const completion = await openrouter.chat.completions.create({
      model: "x-ai/grok-3-mini",
      max_tokens: 300,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Action requested: ${action}\n\n${actionPrompt}\n\nLesson details:\n${lessonSummary}`,
        },
      ],
    });

    const reply = completion.choices[0]?.message?.content?.trim() ?? "";
    res.json({ reply, poweredBy: "Grok" });
  } catch (err) {
    console.error("Grok voice error:", err);
    res.status(500).json({ error: "Could not generate a reply. Please try again." });
  }
});

export default router;
