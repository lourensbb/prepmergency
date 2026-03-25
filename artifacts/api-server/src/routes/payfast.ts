import { Router, type IRouter, type Request, type Response } from "express";
import { db, payments } from "@workspace/db";

const router: IRouter = Router();

router.post("/payfast/notify", async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as Record<string, string>;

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
