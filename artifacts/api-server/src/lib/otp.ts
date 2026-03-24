import { createHash, randomInt } from "crypto";

export function generateOTP(): string {
  return String(randomInt(100000, 999999));
}

export function hashOTP(otp: string): string {
  return createHash("sha256").update(otp).digest("hex");
}

export function verifyOTP(otp: string, hash: string): boolean {
  return hashOTP(otp) === hash;
}

export function otpExpiresAt(): Date {
  const d = new Date();
  d.setMinutes(d.getMinutes() + 15);
  return d;
}
