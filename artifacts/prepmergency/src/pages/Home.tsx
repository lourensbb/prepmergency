import { useAuth } from "@/contexts/AuthContext";
import { getAnonymousUsage, FREE_LESSON_LIMIT } from "@/lib/auth";
import heroImage from "@assets/Blue_and_Yellow_Minimalist_Productivity_Tips_Youtube_Thumbnail_1774399069399.png";
import VoiceEmergency from "@/components/VoiceEmergency";

import type { StandardMission } from "@/lib/missions-library";

interface HomeProps {
  onChaosMode: () => void;
  onBrowse: () => void;
  onSignIn: () => void;
  isLoggedIn: boolean;
  onVoiceMission?: (mission: StandardMission) => void;
}

export default function Home({ onChaosMode, onBrowse, onSignIn, isLoggedIn, onVoiceMission }: HomeProps) {
  const { user } = useAuth();
  const usageCount = getAnonymousUsage();
  const lessonsLeft = Math.max(0, FREE_LESSON_LIMIT - usageCount);

  return (
    <div style={{
      minHeight: "calc(100dvh - 65px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "flex-start",
      padding: "36px 24px 36px",
      textAlign: "center",
      position: "relative",
    }}>
      {/* Ambient background glow */}
      <div style={{
        position: "absolute",
        top: "-60px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "320px",
        height: "320px",
        borderRadius: "50%",
        background: "radial-gradient(ellipse at center, hsl(var(--primary) / 0.12) 0%, transparent 70%)",
        pointerEvents: "none",
        zIndex: 0,
      }} />

      {/* Hero */}
      <div style={{ marginBottom: "40px", position: "relative", zIndex: 1 }}>
        {/* Icon with glow ring */}
        <div style={{ position: "relative", display: "inline-block", marginBottom: "24px" }}>
          <div style={{
            position: "absolute",
            inset: "-12px",
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, hsl(var(--primary) / 0.25) 0%, transparent 70%)",
            filter: "blur(8px)",
          }} />
          <div style={{
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "80px",
            height: "80px",
            borderRadius: "24px",
            background: "linear-gradient(145deg, hsl(var(--primary) / 0.2) 0%, hsl(var(--primary) / 0.08) 100%)",
            border: "1px solid hsl(var(--primary) / 0.25)",
            boxShadow: "0 0 0 1px hsl(var(--primary) / 0.08), inset 0 1px 0 hsl(var(--foreground) / 0.06)",
          }}>
            <span style={{ fontSize: "40px", lineHeight: 1 }}>⚡</span>
          </div>
        </div>

        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(38px, 11vw, 56px)",
          fontWeight: 800,
          lineHeight: 1.05,
          margin: "0 0 14px",
          letterSpacing: "-0.03em",
        }}>
          <span style={{ color: "hsl(var(--foreground))" }}>Prep</span>
          <span style={{ color: "hsl(var(--primary))" }}>Mergency</span>
        </h1>

        <p style={{
          color: "hsl(var(--foreground))",
          fontSize: "16px",
          lineHeight: 1.6,
          margin: "0 auto",
          maxWidth: "300px",
          fontWeight: 700,
          textAlign: "center",
        }}>
          Emergency lessons. 60 seconds. No prep needed.
        </p>
        <p style={{
          color: "hsl(var(--muted-foreground))",
          fontSize: "15px",
          lineHeight: 1.5,
          margin: "6px auto 0",
          maxWidth: "300px",
          fontStyle: "italic",
          textAlign: "center",
        }}>
          For when you just don't have a plan!
        </p>
      </div>

      {/* Buttons */}
      <div style={{ width: "100%", maxWidth: "360px", display: "flex", flexDirection: "column", gap: "10px", position: "relative", zIndex: 1 }}>
        {/* Primary CTA */}
        <button
          onClick={onChaosMode}
          style={{
            width: "100%",
            padding: "0 24px",
            height: "72px",
            borderRadius: "20px",
            border: "1px solid hsl(18 100% 68% / 0.4)",
            background: "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
            color: "#fff",
            fontSize: "18px",
            fontWeight: 700,
            fontFamily: "var(--font-display)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            boxShadow: "0 4px 24px hsl(var(--primary) / 0.4), 0 1px 0 hsl(22 100% 72% / 0.3) inset",
            transition: "transform 0.12s ease, box-shadow 0.12s ease",
            WebkitTapHighlightColor: "transparent",
            letterSpacing: "-0.01em",
          }}
          onPointerDown={e => {
            e.currentTarget.style.transform = "scale(0.975)";
            e.currentTarget.style.boxShadow = "0 2px 12px hsl(var(--primary) / 0.3)";
          }}
          onPointerUp={e => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "0 4px 24px hsl(var(--primary) / 0.4), 0 1px 0 hsl(22 100% 72% / 0.3) inset";
          }}
          onPointerLeave={e => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "0 4px 24px hsl(var(--primary) / 0.4), 0 1px 0 hsl(22 100% 72% / 0.3) inset";
          }}
        >
          <span style={{ fontSize: "24px" }}>⚡</span>
          I need a lesson NOW
        </button>

        {/* Trust pills */}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "16px", padding: "2px 0 8px" }}>
          {["⚡ Instant", "📴 Works offline", "✏️ No setup"].map((label) => (
            <span key={label} style={{
              fontSize: "11px",
              fontWeight: 500,
              color: "hsl(var(--muted-foreground))",
              letterSpacing: "0.01em",
              opacity: 0.75,
            }}>
              {label}
            </span>
          ))}
        </div>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "0 4px" }}>
          <div style={{ flex: 1, height: "1px", background: "linear-gradient(to right, transparent, hsl(var(--border)))" }} />
          <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "12px", fontWeight: 500 }}>or</span>
          <div style={{ flex: 1, height: "1px", background: "linear-gradient(to left, transparent, hsl(var(--border)))" }} />
        </div>

        {/* Secondary CTA */}
        <button
          onClick={onBrowse}
          style={{
            width: "100%",
            padding: "0 24px",
            height: "60px",
            borderRadius: "16px",
            border: "1px solid hsl(var(--card-border))",
            background: "linear-gradient(160deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
            color: "hsl(var(--foreground))",
            fontSize: "15px",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            transition: "transform 0.12s ease, border-color 0.15s ease",
            WebkitTapHighlightColor: "transparent",
            boxShadow: "inset 0 1px 0 hsl(var(--foreground) / 0.05)",
          }}
          onPointerDown={e => {
            e.currentTarget.style.transform = "scale(0.98)";
            e.currentTarget.style.borderColor = "hsl(var(--primary) / 0.4)";
          }}
          onPointerUp={e => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.borderColor = "hsl(var(--card-border))";
          }}
          onPointerLeave={e => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.borderColor = "hsl(var(--card-border))";
          }}
        >
          <span style={{ opacity: 0.6 }}>🎯</span>
          Let me choose my situation
          <span style={{ color: "hsl(var(--primary))", fontWeight: 700 }}>→</span>
        </button>

        {/* Divider before Voice Emergency */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "4px 4px 0" }}>
          <div style={{ flex: 1, height: "1px", background: "linear-gradient(to right, transparent, hsl(var(--border)))" }} />
          <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "12px", fontWeight: 500 }}>or speak it</span>
          <div style={{ flex: 1, height: "1px", background: "linear-gradient(to left, transparent, hsl(var(--border)))" }} />
        </div>

        {/* Voice Emergency */}
        <VoiceEmergency onVoiceMission={onVoiceMission} />
      </div>

      {/* Hero image */}
      <div style={{
        width: "100%",
        maxWidth: "360px",
        marginTop: "24px",
        position: "relative",
        zIndex: 1,
      }}>
        <div style={{
          borderRadius: "20px",
          overflow: "hidden",
          border: "1px solid hsl(var(--border))",
          boxShadow: "0 8px 32px hsl(0 0% 0% / 0.3)",
          position: "relative",
        }}>
          <img
            src={heroImage}
            alt="A teacher confidently showing students a lesson on a laptop with the PrepMergency app"
            style={{
              width: "100%",
              aspectRatio: "16/9",
              display: "block",
              objectFit: "cover",
              objectPosition: "center top",
            }}
          />
        </div>
      </div>

      {/* Bottom: quota / signed-in state */}
      <div style={{ marginTop: "20px", position: "relative", zIndex: 1 }}>
        {!isLoggedIn && lessonsLeft > 0 && (
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
          }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "24px",
              padding: "6px 14px",
            }}>
              <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
                {lessonsLeft === FREE_LESSON_LIMIT
                  ? `${FREE_LESSON_LIMIT} free INSTANT lessons — no account needed`
                  : `${lessonsLeft} free AI lesson${lessonsLeft === 1 ? "" : "s"} remaining`}
              </span>
            </div>
            <button
              onClick={onSignIn}
              style={{
                background: "none",
                border: "none",
                color: "hsl(var(--primary))",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                padding: "4px 8px",
                textDecoration: "none",
                WebkitTapHighlightColor: "transparent",
                opacity: 0.9,
              }}
            >
              Sign in / Create account
            </button>
          </div>
        )}

        {isLoggedIn && user && (
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "24px",
            padding: "6px 14px",
          }}>
            <span style={{
              width: "20px",
              height: "20px",
              borderRadius: "50%",
              backgroundColor: "hsl(var(--primary) / 0.2)",
              color: "hsl(var(--primary))",
              fontSize: "10px",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}>
              {user.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)}
            </span>
            <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
              {user.name}
            </span>
          </div>
        )}

        {/* Trust note */}
        <p style={{
          marginTop: "16px",
          color: "hsl(var(--muted-foreground))",
          fontSize: "12px",
          lineHeight: 1.5,
          maxWidth: "260px",
          opacity: 0.7,
        }}>
          ✏️ Paper and pens only — any age, any subject
        </p>
      </div>
    </div>
  );
}
