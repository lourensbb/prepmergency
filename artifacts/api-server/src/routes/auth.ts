import { Router, type IRouter, type Request, type Response } from "express";
import { randomUUID, randomBytes } from "crypto";
import { db, users } from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";
import { signToken } from "../lib/jwt";
import { generateOTP, hashOTP, verifyOTP, otpExpiresAt } from "../lib/otp";
import { sendOTPEmail, sendWelcomeEmail } from "../lib/email";
import { authMiddleware } from "../middleware/auth";
import { subscribeToKit } from "../lib/kitcom";
import { z } from "zod";

const router: IRouter = Router();

function generateReferralCode(name: string): string {
  const slug = name.toLowerCase().replace(/[^a-z]/g, "").slice(0, 6);
  const suffix = randomBytes(3).toString("hex");
  return `${slug}-${suffix}`;
}

const RegisterSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  school: z.string().max(200).optional(),
  subjectArea: z.string().max(100).optional(),
  referredBy: z.string().optional(),
  freeUsageCount: z.number().int().min(0).max(100).optional(),
});

const RequestOTPSchema = z.object({
  email: z.string().email(),
});

const VerifyOTPSchema = z.object({
  userId: z.string(),
  otp: z.string().length(6),
});

function buildUserResponse(u: typeof users.$inferSelect) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    school: u.school,
    subjectArea: u.subjectArea,
    referralCode: u.referralCode,
    freeUsageCount: u.freeUsageCount,
    bonusCredits: u.bonusCredits,
    isPro: u.isPro,
    proExpiresAt: u.proExpiresAt,
    hasSeenBenefits: u.hasSeenBenefits,
  };
}

router.post("/register", async (req: Request, res: Response): Promise<void> => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
    return;
  }
  const { name, email, school, subjectArea, referredBy, freeUsageCount } = parsed.data;

  const existing = await db
    .select({ id: users.id, name: users.name })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    const otp = generateOTP();
    const expiresAt = otpExpiresAt();
    await db
      .update(users)
      .set({ otpHash: hashOTP(otp), otpExpiresAt: expiresAt, lastActiveAt: new Date() })
      .where(eq(users.email, email));
    try {
      await sendOTPEmail(email, existing[0].name, otp);
    } catch (e) {
      req.log.error(e, "Failed to send OTP email");
    }
    res.json({ userId: existing[0].id, existing: true });
    return;
  }

  let referrerId: string | null = null;
  if (referredBy) {
    const referrer = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.referralCode, referredBy))
      .limit(1);
    if (referrer.length > 0) {
      referrerId = referrer[0].id;
      await db.update(users)
        .set({ bonusCredits: sql`bonus_credits + 5` })
        .where(eq(users.id, referrerId));
    }
  }

  const id = randomUUID();
  const referralCode = generateReferralCode(name);
  const unsubscribeToken = randomBytes(16).toString("hex");
  const otp = generateOTP();
  const expiresAt = otpExpiresAt();

  await db.insert(users).values({
    id,
    name,
    email,
    school: school ?? null,
    subjectArea: subjectArea ?? null,
    referralCode,
    referredBy: referrerId,
    freeUsageCount: freeUsageCount ?? 0,
    bonusCredits: 10,
    otpHash: hashOTP(otp),
    otpExpiresAt: expiresAt,
    marketingConsent: 1,
    emailVerified: 0,
    unsubscribeToken,
    isPro: false,
    hasSeenBenefits: false,
  });

  try {
    await sendOTPEmail(email, name, otp);
  } catch (e) {
    req.log.error(e, "Failed to send OTP email");
  }

  try {
    await sendWelcomeEmail(email, name);
  } catch (e) {
    req.log.error(e, "Failed to send welcome email");
  }

  res.json({ userId: id, existing: false, bonusCredits: 10 });
});

router.post("/request-otp", async (req: Request, res: Response): Promise<void> => {
  const parsed = RequestOTPSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid email" });
    return;
  }
  const { email } = parsed.data;

  const user = await db
    .select({ id: users.id, name: users.name })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (user.length === 0) {
    res.status(404).json({ error: "No account found with this email. Please register first." });
    return;
  }

  const otp = generateOTP();
  await db
    .update(users)
    .set({ otpHash: hashOTP(otp), otpExpiresAt: otpExpiresAt(), lastActiveAt: new Date() })
    .where(eq(users.email, email));

  try {
    await sendOTPEmail(email, user[0].name, otp);
  } catch (e) {
    req.log.error(e, "Failed to send OTP email");
  }

  res.json({ userId: user[0].id });
});

router.post("/verify-otp", async (req: Request, res: Response): Promise<void> => {
  const parsed = VerifyOTPSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const { userId, otp } = parsed.data;

  const user = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (user.length === 0) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const u = user[0];
  if (!u.otpHash || !u.otpExpiresAt) {
    res.status(400).json({ error: "No OTP requested" });
    return;
  }

  if (new Date() > u.otpExpiresAt) {
    res.status(400).json({ error: "OTP has expired. Please request a new one." });
    return;
  }

  if (!verifyOTP(otp, u.otpHash)) {
    res.status(400).json({ error: "Incorrect code. Please try again." });
    return;
  }

  const isNewUser = u.emailVerified === 0;

  await db
    .update(users)
    .set({ otpHash: null, otpExpiresAt: null, emailVerified: 1, lastActiveAt: new Date() })
    .where(eq(users.id, userId));

  if (isNewUser) {
    subscribeToKit(u.email, u.name, false).catch(() => {});
  }

  const token = await signToken({ sub: u.id, email: u.email, name: u.name });

  res.json({
    token,
    isNewUser,
    user: buildUserResponse(u),
  });
});

router.get("/me", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const user = await db
    .select()
    .from(users)
    .where(eq(users.id, req.user!.sub))
    .limit(1);

  if (user.length === 0) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json(buildUserResponse(user[0]));
});

router.post("/seen-benefits", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  await db
    .update(users)
    .set({ hasSeenBenefits: true })
    .where(eq(users.id, req.user!.sub));
  res.json({ ok: true });
});

router.get("/referral-stats", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.sub;
  const user = await db
    .select({ referralCode: users.referralCode })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (user.length === 0) { res.status(404).json({ error: "Not found" }); return; }

  const [referralCount] = await db
    .select({ count: count() })
    .from(users)
    .where(eq(users.referredBy, userId));

  const appBase = process.env.APP_URL ?? "https://lesson-generator.replit.app";
  const referralCode = user[0].referralCode;
  const referralLink = `${appBase}?ref=${referralCode}`;

  res.json({ referralCode, referralLink, referralCount: referralCount?.count ?? 0 });
});

router.post("/claim-free-credits", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const user = await db
    .select({ bonusCredits: users.bonusCredits, hasSeenBenefits: users.hasSeenBenefits })
    .from(users)
    .where(eq(users.id, req.user!.sub))
    .limit(1);

  if (user.length === 0) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const u = user[0];
  if (u.hasSeenBenefits) {
    res.json({ bonusCredits: u.bonusCredits, alreadyClaimed: true });
    return;
  }

  const newCredits = u.bonusCredits + 10;
  await db
    .update(users)
    .set({ bonusCredits: newCredits, hasSeenBenefits: true })
    .where(eq(users.id, req.user!.sub));

  res.json({ bonusCredits: newCredits, alreadyClaimed: false });
});

export default router;
