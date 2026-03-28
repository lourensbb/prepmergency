import { Resend } from "resend";
import { logger } from "./logger";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

// Falls back to Resend's shared sender until prepmergency.com is verified at resend.com/domains
const FROM_ADDRESS =
  process.env.RESEND_FROM_EMAIL ?? "PrepMergency <onboarding@resend.dev>";
const APP_URL = "https://prepmergency.com";

async function safeSend(payload: Parameters<Resend["emails"]["send"]>[0]): Promise<void> {
  if (!resend) return;
  const { data, error } = await resend.emails.send(payload);
  if (error) {
    logger.error(
      { error, to: payload.to, subject: payload.subject },
      "[Resend] Email send failed — check domain verification at resend.com/domains"
    );
    throw new Error(`Resend error: ${error.message}`);
  }
  logger.info({ id: data?.id, to: payload.to, subject: payload.subject }, "[Resend] Email sent");
}

export async function sendOTPEmail(
  to: string,
  name: string,
  otp: string
): Promise<void> {
  if (!resend) {
    logger.info({ to, otp }, "[DEV] OTP email — no RESEND_API_KEY set");
    return;
  }

  await safeSend({
    from: FROM_ADDRESS,
    to,
    subject: `Your PrepMergency login code: ${otp}`,
    html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #0D1B2A; color: #f0f4f8; border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 32px;">
          <span style="font-size: 40px;">⚡</span>
          <h1 style="font-size: 28px; font-weight: 800; margin: 12px 0 4px;">
            <span style="color: #fff;">Prep</span><span style="color: #FF6B35;">Mergency</span>
          </h1>
        </div>
        <p style="color: #94a3b8; margin-bottom: 8px;">Hi ${name},</p>
        <p style="color: #94a3b8; margin-bottom: 32px;">Here is your one-time login code. It expires in 15 minutes.</p>
        <div style="background: #162032; border: 2px solid #FF6B35; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 32px;">
          <span style="font-size: 40px; font-weight: 800; letter-spacing: 8px; color: #FF6B35;">${otp}</span>
        </div>
        <p style="color: #64748b; font-size: 13px; text-align: center;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

export async function sendWelcomeEmail(
  to: string,
  name: string
): Promise<void> {
  if (!resend) {
    logger.info({ to }, "[DEV] Welcome email — no RESEND_API_KEY set");
    return;
  }

  await safeSend({
    from: FROM_ADDRESS,
    to,
    subject: "Welcome to PrepMergency — emergency lessons, sorted ⚡",
    html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #0D1B2A; color: #f0f4f8; border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 32px;">
          <span style="font-size: 40px;">⚡</span>
          <h1 style="font-size: 28px; font-weight: 800; margin: 12px 0 4px;">
            <span style="color: #fff;">Prep</span><span style="color: #FF6B35;">Mergency</span>
          </h1>
        </div>
        <p style="color: #94a3b8; margin-bottom: 8px;">Hi ${name},</p>
        <p style="color: #94a3b8; margin-bottom: 16px;">
          You're in. No lesson plan? No problem — PrepMergency has you covered in 60 seconds.
        </p>
        <p style="color: #94a3b8; margin-bottom: 32px;">
          Tap <strong style="color: #FF6B35;">I need a lesson NOW</strong> for an instant activity, or choose your situation for a tailored AI-generated lesson.
        </p>
        <div style="text-align: center; margin-bottom: 32px;">
          <a href="${APP_URL}" style="display: inline-block; background: #FF6B35; color: #fff; font-weight: 700; font-size: 16px; padding: 14px 28px; border-radius: 12px; text-decoration: none;">
            Open PrepMergency ⚡
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px; text-align: center;">
          Share with a colleague — every referral earns you bonus lessons.
        </p>
      </div>
    `,
  });
}
