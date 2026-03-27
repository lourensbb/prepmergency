import { useState } from "react";
import { register, requestOTP, verifyOTP, type AuthSession, FREE_LESSON_LIMIT } from "@/lib/auth";
import { useAuth } from "@/contexts/AuthContext";

type Step = "info" | "otp";
type Mode = "register" | "login";

interface AuthGateProps {
  onSuccess: (isNewUser?: boolean) => void;
  onDismiss?: () => void;
  trigger?: "quota" | "voluntary";
}

const SUBJECT_OPTIONS = [
  "English", "Maths", "Science", "History", "Geography",
  "Languages", "Art & Design", "PE", "Music", "Other",
];

function InputStyle(hasError?: boolean): React.CSSProperties {
  return {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "12px",
    border: hasError ? "2px solid hsl(var(--destructive))" : "1px solid hsl(var(--border))",
    backgroundColor: "hsl(var(--card))",
    color: "hsl(var(--foreground))",
    fontSize: "16px",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
    WebkitAppearance: "none",
  };
}

function LabelStyle(): React.CSSProperties {
  return {
    fontSize: "16px",
    fontWeight: 600,
    color: "hsl(var(--muted-foreground))",
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    display: "block",
    marginBottom: "8px",
  };
}

export default function AuthGate({ onSuccess, onDismiss, trigger = "quota" }: AuthGateProps) {
  const { login } = useAuth();
  const [mode, setMode] = useState<Mode>("register");
  const [step, setStep] = useState<Step>("info");
  const [userId, setUserId] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [school, setSchool] = useState("");
  const [subjectArea, setSubjectArea] = useState("");

  const referredBy = (() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get("ref") ?? undefined;
    } catch {
      return undefined;
    }
  })();

  async function handleInfoSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      let uid: string;
      if (mode === "register") {
        const res = await register({ name, email, school: school || undefined, subjectArea: subjectArea || undefined, referredBy });
        uid = res.userId;
      } else {
        const res = await requestOTP(email);
        uid = res.userId;
      }
      setUserId(uid);
      setStep("otp");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleOTPSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (otp.length !== 6) { setError("Enter the 6-digit code from your email."); return; }
    setLoading(true);
    try {
      const result = await verifyOTP(userId, otp);
      login(result);
      onSuccess(result.isNewUser);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Incorrect code. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    setOtp("");
    setLoading(true);
    try {
      if (mode === "register") {
        await register({ name, email, school: school || undefined, subjectArea: subjectArea || undefined, referredBy });
      } else {
        await requestOTP(email);
      }
      setError("New code sent. Check your inbox.");
    } catch {
      setError("Couldn't resend. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const BtnStyle = (disabled?: boolean): React.CSSProperties => ({
    width: "100%",
    padding: "16px",
    borderRadius: "14px",
    border: "none",
    backgroundColor: disabled ? "hsl(var(--muted))" : "hsl(var(--primary))",
    color: disabled ? "hsl(var(--muted-foreground))" : "#fff",
    fontSize: "16px",
    fontWeight: 700,
    fontFamily: "var(--font-display)",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: loading ? 0.7 : 1,
    transition: "all 0.15s",
    minHeight: "54px",
    WebkitTapHighlightColor: "transparent",
  });

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      zIndex: 100,
      backgroundColor: "hsl(var(--background))",
      display: "flex",
      flexDirection: "column",
      overflowY: "auto",
    }}>
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: "40px 24px 32px",
        maxWidth: "440px",
        margin: "0 auto",
        width: "100%",
      }}>
        {onDismiss && (
          <button
            onClick={onDismiss}
            style={{
              alignSelf: "flex-end",
              background: "none",
              border: "none",
              color: "hsl(var(--muted-foreground))",
              fontSize: "24px",
              cursor: "pointer",
              padding: "4px 8px",
              marginBottom: "8px",
              WebkitTapHighlightColor: "transparent",
            }}
            aria-label="Close"
          >
            ×
          </button>
        )}

        <div style={{ marginBottom: "32px" }}>
          <div style={{
            width: "56px",
            height: "56px",
            borderRadius: "16px",
            backgroundColor: "hsl(var(--primary) / 0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "20px",
          }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <path d="M16 3 L8 16 H14 L12 25 L20 12 H14 Z" fill="hsl(var(--primary))"/>
            </svg>
          </div>

          {trigger === "quota" && step === "info" && (
            <div style={{
              backgroundColor: "hsl(var(--primary) / 0.08)",
              border: "1px solid hsl(var(--primary) / 0.25)",
              borderRadius: "10px",
              padding: "12px 16px",
              marginBottom: "20px",
              fontSize: "13px",
              color: "hsl(var(--muted-foreground))",
            }}>
              You've used your {FREE_LESSON_LIMIT} free AI lessons. Create a free account to keep going.
            </div>
          )}

          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: "26px",
            fontWeight: 800,
            margin: "0 0 8px",
            color: "hsl(var(--foreground))",
          }}>
            {step === "otp"
              ? "Check your email"
              : mode === "register"
              ? "Join free — 10 lessons on us"
              : "Welcome back"}
          </h1>
          <p style={{ fontSize: "16px", color: "hsl(var(--muted-foreground))", margin: 0, lineHeight: 1.5 }}>
            {step === "otp"
              ? `We sent a 6-digit code to ${email}. Enter it below.`
              : mode === "register"
              ? "No credit card needed. Sign up and get 10 free lessons — no prep required."
              : "Enter your email and we'll send you a login code."}
          </p>
        </div>

        {step === "info" && (
          <form onSubmit={handleInfoSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {mode === "register" && (
              <div>
                <label style={LabelStyle()}>Your name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  autoComplete="name"
                  placeholder="Ms Johnson"
                  style={InputStyle()}
                />
              </div>
            )}
            <div>
              <label style={LabelStyle()}>School email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="teacher@school.edu"
                style={InputStyle()}
              />
            </div>
            {mode === "register" && (
              <>
                <div>
                  <label style={LabelStyle()}>School name <span style={{ opacity: 0.5, fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
                  <input
                    type="text"
                    value={school}
                    onChange={e => setSchool(e.target.value)}
                    placeholder="Westfield High"
                    style={InputStyle()}
                  />
                </div>
                <div>
                  <label style={LabelStyle()}>Subject area <span style={{ opacity: 0.5, fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
                  <select
                    value={subjectArea}
                    onChange={e => setSubjectArea(e.target.value)}
                    style={{ ...InputStyle(), color: subjectArea ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))" }}
                  >
                    <option value="">Select subject…</option>
                    {SUBJECT_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </>
            )}

            {error && (
              <p style={{ color: "hsl(var(--destructive))", fontSize: "14px", margin: 0 }}>{error}</p>
            )}

            <button type="submit" disabled={loading} style={BtnStyle(loading)}>
              {loading ? "Sending code…" : mode === "register" ? "Create account →" : "Send login code →"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleOTPSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <label style={LabelStyle()}>6-digit code</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                required
                placeholder="123456"
                style={{
                  ...InputStyle(),
                  fontSize: "32px",
                  letterSpacing: "8px",
                  textAlign: "center",
                  padding: "16px",
                }}
                autoFocus
              />
            </div>

            {error && (
              <p style={{
                color: error.startsWith("New code") ? "hsl(var(--primary))" : "hsl(var(--destructive))",
                fontSize: "14px",
                margin: 0,
              }}>
                {error}
              </p>
            )}

            <button type="submit" disabled={loading || otp.length !== 6} style={BtnStyle(loading || otp.length !== 6)}>
              {loading ? "Verifying…" : "Verify and continue →"}
            </button>

            <button
              type="button"
              onClick={handleResend}
              disabled={loading}
              style={{
                background: "none",
                border: "none",
                color: "hsl(var(--muted-foreground))",
                fontSize: "14px",
                cursor: "pointer",
                textDecoration: "underline",
                padding: "4px",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              Resend code
            </button>
            <button
              type="button"
              onClick={() => { setStep("info"); setOtp(""); setError(""); }}
              style={{
                background: "none",
                border: "none",
                color: "hsl(var(--muted-foreground))",
                fontSize: "14px",
                cursor: "pointer",
                padding: "4px",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              ← Change email
            </button>
          </form>
        )}

        <div style={{ marginTop: "32px", textAlign: "center" }}>
          {mode === "register" ? (
            <p style={{ fontSize: "15px", color: "hsl(var(--muted-foreground))" }}>
              Already have an account?{" "}
              <button
                onClick={() => { setMode("login"); setStep("info"); setError(""); }}
                style={{ background: "none", border: "none", color: "hsl(var(--primary))", fontWeight: 600, cursor: "pointer", padding: 0, fontSize: "15px" }}
              >
                Sign in
              </button>
            </p>
          ) : (
            <p style={{ fontSize: "15px", color: "hsl(var(--muted-foreground))" }}>
              New here?{" "}
              <button
                onClick={() => { setMode("register"); setStep("info"); setError(""); }}
                style={{ background: "none", border: "none", color: "hsl(var(--primary))", fontWeight: 600, cursor: "pointer", padding: 0, fontSize: "15px" }}
              >
                Create free account
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
