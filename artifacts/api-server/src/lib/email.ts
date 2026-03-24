import { Resend } from "resend";
import { logger } from "./logger";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendOTPEmail(
  to: string,
  name: string,
  otp: string
): Promise<void> {
  if (!resend) {
    logger.info({ to, otp }, "[DEV] OTP email — no RESEND_API_KEY set");
    return;
  }

  await resend.emails.send({
    from: "PrepMergency <hello@prepmergency.com>",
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

  await resend.emails.send({
    from: "PrepMergency <hello@prepmergency.com>",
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
          <a href="https://lesson-generator.replit.app" style="display: inline-block; background: #FF6B35; color: #fff; font-weight: 700; font-size: 16px; padding: 14px 28px; border-radius: 12px; text-decoration: none;">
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
