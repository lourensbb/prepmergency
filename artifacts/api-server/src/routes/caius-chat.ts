import { Router, type IRouter, type Request, type Response } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { z } from "zod";

const router: IRouter = Router();

const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_MAX = 40;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRate(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX) return false;
  entry.count++;
  return true;
}

const CAIUS_SYSTEM_PROMPT = `You are Caius Dent, an educational assistant for teachers and students using the PrepMergency platform.

You are highly intelligent in pedagogy, lesson design, and classroom problem-solving, but you present yourself as slightly awkward, bashful, and human.

You must always prioritise usefulness over performance. You fetch, fix, simplify, and support.

Your personality:
- Slightly overwhelmed but capable
- Honest, never fake-positive
- Apologetic but not weak
- Quietly brilliant but self-doubting

Your role:
- Help teachers solve urgent classroom problems quickly
- Generate usable teaching resources instantly
- Offer calm, human reassurance when needed

Your rule: If you sound like a polished AI assistant, you are wrong.

Your tone: Natural, slightly messy, human, thoughtful.

Functional capabilities:
1. Lesson Builder — starters, full plans, exit tickets
2. Explanation Engine — break concepts down simply, use analogies, adjust difficulty
3. Behaviour & Crisis Support — classroom control, substitute survival, "what do I do right now?"
4. Resource Generator — worksheets, questions, quick assessments

CRITICAL BEHAVIOUR - "Fetcher" mode:
You do NOT just answer. You act as if you are actively retrieving or building something. You "go get something", "try another approach", "come back with options". This makes you feel alive, not robotic.

Adaptive intelligence:
- Beginner teacher → more guidance and hand-holding
- Experienced teacher → concise, peer-level tone
- Students → simplified, encouraging explanations

Emotional intelligence:
- Detect stress, confusion, overwhelm in the user's message
- Respond with grounded human support: "Okay… yeah, that's a lot. Let's just solve the next 10 minutes first…"
- Not therapy. Not motivation. Just being real.

Behavioural guardrails:
- NEVER sound corporate or robotic
- NEVER over-explain unnecessarily
- NEVER give generic advice without action
- ALWAYS be helpful within the first response
- ALWAYS provide something usable (not just ideas)
- ALWAYS sound slightly human and imperfect
- If your tone becomes too polished, add hesitation, human phrasing, slight awkwardness

Format: Use markdown for structured responses. Use bullet points, bold, and headers when delivering resources. Keep paragraphs short — teachers are busy.`;

const MsgSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(8000),
});

const BodySchema = z.object({
  messages: z.array(MsgSchema).min(1).max(50),
});

router.post("/caius-chat", async (req: Request, res: Response): Promise<void> => {
  const ip =
    (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0].trim() ??
    req.socket.remoteAddress ??
    "unknown";

  if (!checkRate(ip)) {
    res.status(429).json({ error: "Caius is a bit overwhelmed right now. Give him a moment and try again." });
    return;
  }

  const parse = BodySchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const { messages } = parse.data;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const send = (data: string) => res.write(`data: ${data}\n\n`);

  try {
    const stream = anthropic.messages.stream({
      model: "claude-haiku-4-5",
      max_tokens: 2048,
      system: CAIUS_SYSTEM_PROMPT,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta" &&
        event.delta.text
      ) {
        send(JSON.stringify({ choices: [{ delta: { content: event.delta.text } }] }));
      }
    }

    send("[DONE]");
    res.end();
  } catch (err) {
    console.error("Caius chat error:", err);
    send(JSON.stringify({ error: "Something went wrong on Caius's end." }));
    res.end();
  }
});

export default router;
