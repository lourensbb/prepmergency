import { logger } from "./logger";

const KIT_API_KEY = process.env.KIT_API_KEY;
const KIT_API_SECRET = process.env.KIT_API_SECRET;
const KIT_FORM_ID = process.env.KIT_FORM_ID;
const KIT_FREE_TAG_ID = process.env.KIT_FREE_TAG_ID;
const KIT_PRO_TAG_ID = process.env.KIT_PRO_TAG_ID;

if (!KIT_API_KEY || !KIT_FORM_ID) {
  logger.warn(
    "[Kit.com] KIT_API_KEY or KIT_FORM_ID not set — subscribe calls will be skipped"
  );
}

async function addTagToSubscriber(email: string, tagId: string, tagLabel: string): Promise<void> {
  if (!KIT_API_KEY) return;
  const res = await fetch(`https://api.convertkit.com/v3/tags/${tagId}/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: KIT_API_KEY, email }),
  });
  if (!res.ok) {
    const text = await res.text();
    logger.warn({ email, tagId, tagLabel, status: res.status, body: text }, "[Kit.com] Tag apply failed");
  } else {
    logger.info({ email, tagId, tagLabel }, "[Kit.com] Tag applied");
  }
}

export async function subscribeToKit(
  email: string,
  firstName: string,
  isPro = false
): Promise<void> {
  if (!KIT_API_KEY || !KIT_FORM_ID) {
    logger.info({ email }, "[Kit.com] Skipping subscribe — KIT_API_KEY or KIT_FORM_ID not set");
    return;
  }
  try {
    const res = await fetch(
      `https://api.convertkit.com/v3/forms/${KIT_FORM_ID}/subscribe`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: KIT_API_KEY,
          email,
          first_name: firstName || "",
        }),
      }
    );
    if (!res.ok) {
      const text = await res.text();
      logger.warn(
        { email, status: res.status, body: text },
        "[Kit.com] Form subscribe failed"
      );
      return;
    }
    logger.info({ email, isPro }, "[Kit.com] Subscribed to form");

    // Apply the correct tag using numeric tag IDs
    const tagId = isPro ? KIT_PRO_TAG_ID : KIT_FREE_TAG_ID;
    const tagLabel = isPro ? "PrepMergency Pro" : "PrepMergency Free";
    if (tagId) {
      await addTagToSubscriber(email, tagId, tagLabel);
    } else {
      logger.warn({ email, isPro }, "[Kit.com] Tag ID not set — skipping tag");
    }
  } catch (err) {
    logger.error({ err, email }, "[Kit.com] Subscribe error");
  }
}

export async function tagKitSubscriberAsPro(email: string): Promise<void> {
  if (!KIT_API_KEY || !KIT_PRO_TAG_ID) {
    logger.warn(
      { email, hasKey: !!KIT_API_KEY, hasTagId: !!KIT_PRO_TAG_ID },
      "[Kit.com] Skipping pro tag — KIT_API_KEY or KIT_PRO_TAG_ID not set"
    );
    return;
  }
  try {
    await addTagToSubscriber(email, KIT_PRO_TAG_ID, "PrepMergency Pro");
    // Also subscribe to the form in case they aren't in Kit yet
    if (KIT_FORM_ID) {
      const res = await fetch(
        `https://api.convertkit.com/v3/forms/${KIT_FORM_ID}/subscribe`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ api_key: KIT_API_KEY, email }),
        }
      );
      if (!res.ok) {
        const text = await res.text();
        logger.warn({ email, status: res.status, body: text }, "[Kit.com] Pro form subscribe failed");
      }
    }
  } catch (err) {
    logger.error({ err, email }, "[Kit.com] Pro tag error");
  }
}
