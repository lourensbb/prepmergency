import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import {
  getSession,
  saveSession,
  clearSession,
  incrementAnonymousUsage,
  resetAnonymousUsage,
  hasQuotaRemaining,
  type AuthSession,
  type AuthUser,
} from "@/lib/auth";

interface AuthContextValue {
  session: AuthSession | null;
  user: AuthUser | null;
  isLoggedIn: boolean;
  login: (session: AuthSession) => void;
  logout: () => void;
  checkAndConsumeQuota: () => "ok" | "gate";
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getApiBase(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(getSession);

  useEffect(() => {
    const stored = getSession();
    if (!stored) return;
    fetch(`${getApiBase()}/api/auth/me`, {
      headers: { Authorization: `Bearer ${stored.token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("session invalid");
        return res.json() as Promise<AuthUser>;
      })
      .then((user) => {
        const refreshed: AuthSession = { token: stored.token, user };
        saveSession(refreshed);
        setSession(refreshed);
      })
      .catch(() => {
        clearSession();
        setSession(null);
      });
  }, []);

  const login = useCallback((s: AuthSession) => {
    saveSession(s);
    setSession(s);
    resetAnonymousUsage();
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const checkAndConsumeQuota = useCallback((): "ok" | "gate" => {
    if (session) return "ok";
    if (!hasQuotaRemaining(null)) return "gate";
    incrementAnonymousUsage();
    return "ok";
  }, [session]);

  return (
    <AuthContext.Provider value={{
      session,
      user: session?.user ?? null,
      isLoggedIn: !!session,
      login,
      logout,
      checkAndConsumeQuota,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
