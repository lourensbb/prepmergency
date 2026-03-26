import { useState } from "react";
import { claimFreeCredits } from "@/lib/auth";

const PRO_FEATURES = [
  { icon: "⚡", title: "Unlimited AI lessons", desc: "Generate as many as you need — no caps, ever." },
  { icon: "🎤", title: "Voice Emergency mode", desc: "Speak your crisis, get a lesson in 60 seconds." },
  { icon: "🧠", title: "Galaxy MCQ quiz engine", desc: "Run live multiplayer quizzes with your class." },
  { icon: "🎯", title: "All 26 offline Missions", desc: "Full library works without internet." },
  { icon: "📚", title: "Full lesson library", desc: "Save, search, and reuse every lesson forever." },
  { icon: "🔄", title: "Lifetime updates", desc: "Every new feature, free — no subscription." },
];

interface BenefitsProps {
  token: string;
  isNewUser?: boolean;
  onUpgrade: () => void;
  onContinueFree: (newBonusCredits: number) => void;
}

export default function Benefits({ token, isNewUser, onUpgrade, onContinueFree }: BenefitsProps) {
  const [claiming, setClaiming] = useState(false);

  async function handleContinueFree() {
    setClaiming(true);
    try {
      const result = await claimFreeCredits(token);
      onContinueFree(result.bonusCredits);
    } catch {
      onContinueFree(10);
    } finally {
      setClaiming(false);
    }
  }

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      zIndex: 80,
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
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{
            width: "64px", height: "64px",
            borderRadius: "20px",
            background: "linear-gradient(135deg, hsl(var(--primary)/0.2), hsl(var(--primary)/0.08))",
            border: "1px solid hsl(var(--primary)/0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "32px",
            margin: "0 auto 20px",
          }}>
            ⭐
          </div>

          {isNewUser && (
            <div style={{
              backgroundColor: "hsl(142 70% 40% / 0.12)",
              border: "1px solid hsl(142 70% 40% / 0.3)",
              borderRadius: "12px",
              padding: "10px 16px",
              marginBottom: "18px",
              fontSize: "13px",
              color: "hsl(142 70% 55%)",
              fontWeight: 600,
            }}>
              Welcome! You've earned 10 free lessons to start.
            </div>
          )}

          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: "28px",
            fontWeight: 800,
            margin: "0 0 8px",
            letterSpacing: "-0.03em",
            color: "hsl(var(--foreground))",
            lineHeight: 1.1,
          }}>
            Never get caught<br />
            <span style={{ color: "hsl(var(--primary))" }}>unprepared again.</span>
          </h1>
          <p style={{
            fontSize: "14px",
            color: "hsl(var(--muted-foreground))",
            margin: 0,
            lineHeight: 1.5,
          }}>
            PrepMergency Pro — one payment, full access, forever.
          </p>
        </div>

        <div style={{
          background: "linear-gradient(160deg, hsl(var(--card)) 0%, hsl(211 50% 11%) 100%)",
          border: "1px solid hsl(var(--primary)/0.25)",
          borderRadius: "20px",
          padding: "20px",
          marginBottom: "20px",
        }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginBottom: "4px" }}>
            <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "16px", fontWeight: 600 }}>~$</span>
            <span style={{
              fontFamily: "var(--font-display)",
              fontSize: "48px",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1,
            }}>20</span>
            <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", alignSelf: "center" }}>/ year</span>
          </div>
          <p style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", margin: "0 0 16px" }}>
            Billed in ZAR · pay via PayFast multi-currency
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {PRO_FEATURES.map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                <span style={{
                  width: "30px", height: "30px", flexShrink: 0,
                  borderRadius: "8px",
                  background: "hsl(var(--primary)/0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "15px",
                }}>
                  {f.icon}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "hsl(var(--foreground))" }}>
                    {f.title}
                  </p>
                  <p style={{ margin: 0, fontSize: "12px", color: "hsl(var(--muted-foreground))", lineHeight: 1.4 }}>
                    {f.desc}
                  </p>
                </div>
                <span style={{ color: "#22c55e", fontSize: "14px", flexShrink: 0 }}>✓</span>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onUpgrade}
          style={{
            width: "100%",
            padding: "16px",
            borderRadius: "14px",
            border: "none",
            background: "linear-gradient(135deg, hsl(22 100% 60%), hsl(10 100% 50%))",
            color: "#fff",
            fontSize: "16px",
            fontWeight: 700,
            fontFamily: "var(--font-display)",
            cursor: "pointer",
            marginBottom: "12px",
            minHeight: "54px",
            WebkitTapHighlightColor: "transparent",
            boxShadow: "0 4px 24px rgba(255,60,0,0.3)",
          }}
        >
          Go Pro — 365 ZAR / year
        </button>

        <button
          onClick={handleContinueFree}
          disabled={claiming}
          style={{
            background: "none",
            border: "none",
            color: "hsl(var(--muted-foreground))",
            fontSize: "13px",
            cursor: claiming ? "default" : "pointer",
            textDecoration: "underline",
            padding: "8px",
            WebkitTapHighlightColor: "transparent",
            opacity: claiming ? 0.6 : 1,
            width: "100%",
            textAlign: "center",
          }}
        >
          {claiming ? "Saving…" : isNewUser
            ? "Continue for free — keep your 10 lessons"
            : "Continue for free"}
        </button>

        <p style={{
          fontSize: "10px",
          color: "hsl(var(--muted-foreground))",
          opacity: 0.5,
          textAlign: "center",
          margin: "12px 0 0",
          lineHeight: 1.5,
        }}>
          *1-year access for the purchasing teacher. No auto-renewal.
        </p>
      </div>
    </div>
  );
}
