import { Router, type IRouter, type Request, type Response } from "express";
import { createHash } from "crypto";
import { db, payments, users } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { tagKitSubscriberAsPro } from "../lib/kitcom";

const router: IRouter = Router();

const SANDBOX_MODE = process.env.PAYFAST_SANDBOX === "true";

const PAYFAST_PRODUCTION_IPS = [
  "197.97.145.144",
  "197.97.145.145",
  "197.97.145.146",
  "197.97.145.147",
  "196.33.227.224",
  "196.33.227.225",
  "196.33.227.226",
  "196.33.227.227",
];

const PAYFAST_SANDBOX_IPS = [
  "196.33.227.240",
  "196.33.227.241",
  "196.33.227.242",
  "196.33.227.243",
  "197.97.145.0",
];

const PAYFAST_VALID_IPS = SANDBOX_MODE ? PAYFAST_SANDBOX_IPS : PAYFAST_PRODUCTION_IPS;

const LIFETIME_TOTAL_SLOTS = 159;

const PRODUCTS = {
  monthly: {
    itemName: "PrepMergency Monthly Subscription",
    minAmountZAR: 79,
    recurringAmount: "79.00",
    frequency: "3",
    cycles: "0",
    subscriptionType: "1",
  },
  annual: {
    itemName: "PrepMergency - One Year Full Access",
    minAmountZAR: 599,
    recurringAmount: "599.00",
    frequency: "6",
    cycles: "0",
    subscriptionType: "1",
  },
  lifetime: {
    itemName: "PrepMergency - Lifetime Access",
    minAmountZAR: 999,
    amount: "999.00",
  },
} as const;

export const SANDBOX_CONFIG = {
  sandbox: SANDBOX_MODE,
  merchantId: SANDBOX_MODE ? "10004002" : (process.env.PAYFAST_MERCHANT_ID ?? "10010820"),
  merchantKey: SANDBOX_MODE ? "46f0cd694581a" : (process.env.PAYFAST_MERCHANT_KEY ?? ""),
  actionUrl: SANDBOX_MODE
    ? "https://sandbox.payfast.co.za/eng/process"
    : "https://payment.payfast.io/eng/process",
  monthlyAmount: PRODUCTS.monthly.recurringAmount,
  monthlyItemName: PRODUCTS.monthly.itemName,
  monthlyRecurringAmount: PRODUCTS.monthly.recurringAmount,
  monthlyFrequency: PRODUCTS.monthly.frequency,
  monthlyCycles: PRODUCTS.monthly.cycles,
  monthlySubscriptionType: PRODUCTS.monthly.subscriptionType,
  annualAmount: PRODUCTS.annual.recurringAmount,
  annualItemName: PRODUCTS.annual.itemName,
  annualRecurringAmount: PRODUCTS.annual.recurringAmount,
  annualFrequency: PRODUCTS.annual.frequency,
  annualCycles: PRODUCTS.annual.cycles,
  annualSubscriptionType: PRODUCTS.annual.subscriptionType,
  lifetimeAmount: PRODUCTS.lifetime.amount,
  lifetimeItemName: PRODUCTS.lifetime.itemName,
  amount: PRODUCTS.annual.recurringAmount,
};

function verifyPayFastSignature(body: Record<string, string>): boolean {
  const { signature, ...rest } = body;
  if (!signature) return false;

  const sorted = Object.keys(rest)
    .sort()
    .filter(k => rest[k] !== "" && rest[k] != null)
    .map(k => `${k}=${encodeURIComponent(rest[k]).replace(/%20/g, "+")}`)
    .join("&");

  const passphrase = SANDBOX_MODE ? "" : (process.env.PAYFAST_PASSPHRASE ?? "");
  const payload = passphrase
    ? `${sorted}&passphrase=${encodeURIComponent(passphrase).replace(/%20/g, "+")}`
    : sorted;

  const expected = createHash("md5").update(payload).digest("hex");
  return expected === signature;
}

router.get("/payfast/config", (_req: Request, res: Response): void => {
  res.json(SANDBOX_CONFIG);
});

router.get("/payfast/lifetime-slots", async (_req: Request, res: Response): Promise<void> => {
  try {
    const lifetimePayments = await db
      .select({ id: payments.id })
      .from(payments)
      .where(
        and(
          eq(payments.isComplete, true),
          eq(payments.itemName, PRODUCTS.lifetime.itemName),
        )
      );

    const claimed = lifetimePayments.length;
    const remaining = Math.max(0, LIFETIME_TOTAL_SLOTS - claimed);

    res.json({
      total: LIFETIME_TOTAL_SLOTS,
      claimed,
      remaining,
    });
  } catch (err) {
    console.error("lifetime-slots error:", err);
    res.json({ total: LIFETIME_TOTAL_SLOTS, claimed: 0, remaining: LIFETIME_TOTAL_SLOTS });
  }
});

router.post("/payfast/notify", async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as Record<string, string>;

    const sourceIp = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ?? req.socket.remoteAddress ?? "";
    const signatureValid = verifyPayFastSignature(body);

    if (!signatureValid) {
      console.warn(`PayFast notify rejected — invalid signature from IP: ${sourceIp} [sandbox=${SANDBOX_MODE}]`);
      res.status(400).send("invalid");
      return;
    }

    const isKnownIp = PAYFAST_VALID_IPS.includes(sourceIp);
    if (!isKnownIp) {
      if (SANDBOX_MODE) {
        console.info(`PayFast sandbox notify — unknown IP ${sourceIp} (expected in sandbox, continuing)`);
      } else {
        console.warn(`PayFast notify warning — valid signature but unexpected IP: ${sourceIp}`);
      }
    }

    const pfPaymentId = body["pf_payment_id"] ?? `unknown_${Date.now()}`;
    const paymentStatus = body["payment_status"] ?? "UNKNOWN";
    const amountGross = body["amount_gross"];
    const itemName = body["item_name"] ?? "";
    const emailAddress = body["email_address"];
    const buyerFirstName = body["name_first"];
    const buyerLastName = body["name_last"];
    const isComplete = paymentStatus === "COMPLETE";

    console.info(`PayFast notify [sandbox=${SANDBOX_MODE}] status=${paymentStatus} item="${itemName}" email=${emailAddress ?? "none"}`);

    const amountPaid = parseFloat(amountGross ?? "0");
    const itemLower = itemName.toLowerCase();
    const isMonthly = itemLower.includes("monthly subscription") && amountPaid >= PRODUCTS.monthly.minAmountZAR;
    const isLifetime = itemLower.includes("lifetime") && amountPaid >= PRODUCTS.lifetime.minAmountZAR;
    const isAnnual = itemLower.includes("one year") && amountPaid >= PRODUCTS.annual.minAmountZAR;
    const isKnownProduct = isMonthly || isLifetime || isAnnual;

    if (isComplete && !isKnownProduct) {
      console.warn(`PayFast notify — unknown product or underpaid: item="${itemName}" amount=${amountGross}`);
    }

    let linkedUserId: string | null = null;

    if (isComplete && isKnownProduct && emailAddress) {
      const matchedUsers = await db
        .select({ id: users.id, proExpiresAt: users.proExpiresAt })
        .from(users)
        .where(eq(users.email, emailAddress.toLowerCase().trim()))
        .limit(1);

      if (matchedUsers.length > 0) {
        linkedUserId = matchedUsers[0].id;
        const currentExpiry = matchedUsers[0].proExpiresAt;

        let proExpiresAt: Date;

        if (isLifetime) {
          proExpiresAt = new Date("2099-12-31T23:59:59Z");
        } else if (isMonthly) {
          const base = currentExpiry && currentExpiry > new Date() ? new Date(currentExpiry) : new Date();
          proExpiresAt = new Date(base);
          proExpiresAt.setMonth(proExpiresAt.getMonth() + 1);
        } else {
          const base = currentExpiry && currentExpiry > new Date() ? new Date(currentExpiry) : new Date();
          proExpiresAt = new Date(base);
          proExpiresAt.setFullYear(proExpiresAt.getFullYear() + 1);
        }

        await db
          .update(users)
          .set({ isPro: true, proExpiresAt })
          .where(eq(users.id, linkedUserId));

        if (!SANDBOX_MODE) {
          tagKitSubscriberAsPro(emailAddress).catch(() => {});
        }
        console.info(`PayFast: upgraded user ${linkedUserId} to Pro [monthly=${isMonthly} lifetime=${isLifetime} expires=${proExpiresAt.toISOString()}] [sandbox=${SANDBOX_MODE}]`);
      }
    }

    await db.insert(payments).values({
      pfPaymentId,
      paymentStatus,
      amountGross,
      itemName,
      emailAddress,
      buyerFirstName,
      buyerLastName,
      isComplete,
      userId: linkedUserId,
      rawPayload: JSON.stringify(body),
    }).onConflictDoNothing();

    res.status(200).send("ok");
  } catch (err) {
    console.error("PayFast notify error:", err);
    res.status(200).send("ok");
  }
});

export default router;
