import { SignJWT, jwtVerify } from "jose";

const rawSecret = process.env.SESSION_SECRET;

if (!rawSecret) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable is required in production");
  } else {
    console.warn("[jwt] SESSION_SECRET not set — using insecure dev fallback. Set this before deploying.");
  }
}

const secret = new TextEncoder().encode(rawSecret ?? "prepmergency-dev-secret-change-in-prod");

export interface JWTPayload {
  sub: string;
  email: string;
  name: string;
}

export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
}

export async function verifyToken(token: string): Promise<JWTPayload> {
  const { payload } = await jwtVerify(token, secret);
  return payload as unknown as JWTPayload;
}
