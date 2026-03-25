import { Router, type IRouter, type Request, type Response } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { z } from "zod";

const router: IRouter = Router();

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_MAX = 10;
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

const TipRequestBody = z.object({
  lessonTitle: z.string().min(1).max(200),
  openingScript: z.string().min(1).max(1000).optional(),
  category: z.string().max(100).optional(),
});

router.post("/teaching-tip", async (req: Request, res: Response): Promise<void> => {
  const ip = (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0].trim() ?? req.socket.remoteAddress ?? "unknown";
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: "Too many requests. Please try again later." });
    return;
  }

  const parse = TipRequestBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const { lessonTitle, openingScript, category } = parse.data;

  try {
    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 8192,
      system: "You are an expert educational consultant. Reply in plain text only — no markdown, no headings, no bullet points.",
      messages: [
        {
          role: "user",
          content: `A teacher is about to teach this emergency lesson: "${lessonTitle}".${category ? ` Category: ${category}.` : ""}${openingScript ? ` Opening: "${openingScript.slice(0, 200)}"` : ""}\n\nGive ONE concise, practical classroom tip (2-3 sentences) to help them execute it confidently and keep students engaged. Be direct and encouraging.`,
        },
      ],
    });

    const block = message.content[0];
    const tip = block.type === "text" ? block.text.trim() : "";
    res.json({ tip, poweredBy: "Claude" });
  } catch (err) {
    console.error("Claude teaching tip error:", err);
    res.status(500).json({ error: "Could not generate tip. Please try again." });
  }
});

export default router;
