import { logger } from "./logger";

const KIT_API_KEY = process.env.KIT_API_KEY;
const KIT_FORM_ID = process.env.KIT_FORM_ID;
const KIT_PRO_TAG_ID = process.env.KIT_PRO_TAG_ID;

if (!KIT_API_KEY || !KIT_FORM_ID) {
  logger.warn("[Kit.com] KIT_API_KEY or KIT_FORM_ID not set — subscribe calls will be skipped. Required Replit secrets: KIT_API_KEY, KIT_FORM_ID, KIT_PRO_TAG_ID");
}

export async function subscribeToKit(email: string, firstName: string, isPro = false): Promise<void> {
  if (!KIT_API_KEY || !KIT_FORM_ID) {
    logger.info({ email }, "[Kit.com] Skipping subscribe — KIT_API_KEY or KIT_FORM_ID not set");
    return;
  }
  try {
    const tags = isPro ? ["pro"] : ["free"];
    const res = await fetch(`https://api.convertkit.com/v3/forms/${KIT_FORM_ID}/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: KIT_API_KEY, email, first_name: firstName || "", tags }),
    });
    if (!res.ok) {
      const text = await res.text();
      logger.warn({ email, tags, status: res.status, body: text }, "[Kit.com] Subscribe failed");
    } else {
      logger.info({ email, tags }, "[Kit.com] Subscribed");
    }
  } catch (err) {
    logger.error({ err, email }, "[Kit.com] Subscribe error");
  }
}

export async function tagKitSubscriberAsPro(email: string): Promise<void> {
  if (!KIT_API_KEY || !KIT_PRO_TAG_ID) {
    logger.info({ email }, "[Kit.com] Skipping pro tag — KIT_API_KEY or KIT_PRO_TAG_ID not set");
    return;
  }
  try {
    const res = await fetch(`https://api.convertkit.com/v3/tags/${KIT_PRO_TAG_ID}/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: KIT_API_KEY, email }),
    });
    if (!res.ok) {
      const text = await res.text();
      logger.warn({ email, status: res.status, body: text }, "[Kit.com] Pro tag failed");
    } else {
      logger.info({ email }, "[Kit.com] Tagged as Pro");
    }
  } catch (err) {
    logger.error({ err, email }, "[Kit.com] Pro tag error");
  }
}
