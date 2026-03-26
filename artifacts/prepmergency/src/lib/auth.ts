const TOKEN_KEY = "prepmergency_session";
const FREE_USAGE_KEY = "prepmergency_free_usage";
export const FREE_LESSON_LIMIT = 5;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  school?: string | null;
  subjectArea?: string | null;
  referralCode: string;
  freeUsageCount: number;
  bonusCredits: number;
  isPro: boolean;
  proExpiresAt?: string | null;
  hasSeenBenefits: boolean;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export function getSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession): void {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function getAnonymousUsage(): number {
  const raw = localStorage.getItem(FREE_USAGE_KEY);
  return raw ? parseInt(raw, 10) || 0 : 0;
}

export function incrementAnonymousUsage(): number {
  const current = getAnonymousUsage();
  const next = current + 1;
  localStorage.setItem(FREE_USAGE_KEY, String(next));
  return next;
}

export function resetAnonymousUsage(): void {
  localStorage.removeItem(FREE_USAGE_KEY);
}

export function hasQuotaRemaining(session: AuthSession | null): boolean {
  if (session) return true;
  return getAnonymousUsage() < FREE_LESSON_LIMIT;
}

function getApiBase(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

async function apiPost<T>(path: string, body: unknown, token?: string): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${getApiBase()}/api${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data as T;
}

export interface RegisterPayload {
  name: string;
  email: string;
  school?: string;
  subjectArea?: string;
  referredBy?: string;
  freeUsageCount?: number;
}

export async function register(payload: RegisterPayload): Promise<{ userId: string; existing: boolean; bonusCredits?: number }> {
  return apiPost("/auth/register", {
    ...payload,
    freeUsageCount: payload.freeUsageCount ?? getAnonymousUsage(),
  });
}

export async function requestOTP(email: string): Promise<{ userId: string }> {
  return apiPost("/auth/request-otp", { email });
}

export async function verifyOTP(userId: string, otp: string): Promise<{ token: string; user: AuthUser; isNewUser: boolean }> {
  return apiPost("/auth/verify-otp", { userId, otp });
}

export async function claimFreeCredits(token: string): Promise<{ bonusCredits: number; alreadyClaimed: boolean }> {
  return apiPost("/auth/claim-free-credits", {}, token);
}

export async function markBenefitsSeen(token: string): Promise<void> {
  await apiPost("/auth/seen-benefits", {}, token);
}
