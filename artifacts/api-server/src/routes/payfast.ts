import { Router, type IRouter, type Request, type Response } from "express";
import { createHash } from "crypto";
import { db, payments } from "@workspace/db";

const router: IRouter = Router();

const PAYFAST_VALID_IPS = [
  "197.97.145.144",
  "197.97.145.145",
  "197.97.145.146",
  "197.97.145.147",
  "196.33.227.224",
  "196.33.227.225",
  "196.33.227.226",
  "196.33.227.227",
];

function verifyPayFastSignature(body: Record<string, string>): boolean {
  const { signature, ...rest } = body;
  if (!signature) return false;

  const sorted = Object.keys(rest)
    .sort()
    .filter(k => rest[k] !== "" && rest[k] != null)
    .map(k => `${k}=${encodeURIComponent(rest[k]).replace(/%20/g, "+")}`)
    .join("&");

  const passphrase = process.env.PAYFAST_PASSPHRASE;
  const payload = passphrase ? `${sorted}&passphrase=${encodeURIComponent(passphrase).replace(/%20/g, "+")}` : sorted;

  const expected = createHash("md5").update(payload).digest("hex");
  return expected === signature;
}

router.post("/payfast/notify", async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as Record<string, string>;

    const sourceIp = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ?? req.socket.remoteAddress ?? "";
    const signatureValid = verifyPayFastSignature(body);

    if (!signatureValid) {
      console.warn(`PayFast notify rejected — invalid signature from IP: ${sourceIp}`);
      res.status(400).send("invalid");
      return;
    }

    const isKnownIp = PAYFAST_VALID_IPS.includes(sourceIp);
    if (!isKnownIp) {
      console.warn(`PayFast notify warning — valid signature but unexpected IP: ${sourceIp}`);
    }

    const pfPaymentId = body["pf_payment_id"] ?? `unknown_${Date.now()}`;
    const paymentStatus = body["payment_status"] ?? "UNKNOWN";
    const amountGross = body["amount_gross"];
    const itemName = body["item_name"];
    const emailAddress = body["email_address"];
    const buyerFirstName = body["name_first"];
    const buyerLastName = body["name_last"];
    const isComplete = paymentStatus === "COMPLETE";

    await db.insert(payments).values({
      pfPaymentId,
      paymentStatus,
      amountGross,
      itemName,
      emailAddress,
      buyerFirstName,
      buyerLastName,
      isComplete,
      rawPayload: JSON.stringify(body),
    }).onConflictDoNothing();

    res.status(200).send("ok");
  } catch (err) {
    console.error("PayFast notify error:", err);
    res.status(200).send("ok");
  }
});

export default router;
