import { useAuth } from "@/contexts/AuthContext";
import { getAnonymousUsage, FREE_LESSON_LIMIT } from "@/lib/auth";

interface HomeProps {
  onChaosMode: () => void;
  onBrowse: () => void;
  onSignIn: () => void;
  isLoggedIn: boolean;
}

export default function Home({ onChaosMode, onBrowse, onSignIn, isLoggedIn }: HomeProps) {
  const { user } = useAuth();
  const usageCount = getAnonymousUsage();
  const lessonsLeft = Math.max(0, FREE_LESSON_LIMIT - usageCount);

  return (
    <div style={{
      minHeight: "calc(100dvh - 65px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "48px 24px 32px",
      textAlign: "center",
    }}>
      <div style={{ marginBottom: "48px" }}>
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "72px",
          height: "72px",
          borderRadius: "20px",
          backgroundColor: "hsl(var(--primary) / 0.15)",
          marginBottom: "20px",
        }}>
          <span style={{ fontSize: "36px" }}>⚡</span>
        </div>

        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(36px, 10vw, 52px)",
          fontWeight: 800,
          lineHeight: 1.1,
          margin: "0 0 12px",
          letterSpacing: "-0.02em",
        }}>
          <span style={{ color: "hsl(var(--foreground))" }}>Prep</span>
          <span style={{ color: "hsl(var(--primary))" }}>Mergency</span>
        </h1>

        <p style={{
          color: "hsl(var(--muted-foreground))",
          fontSize: "16px",
          lineHeight: 1.6,
          margin: 0,
          maxWidth: "280px",
        }}>
          Emergency lessons.<br />60 seconds. No prep needed.
        </p>
      </div>

      <div style={{ width: "100%", maxWidth: "380px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <button
          onClick={onChaosMode}
          style={{
            width: "100%",
            padding: "20px 24px",
            borderRadius: "16px",
            border: "none",
            backgroundColor: "hsl(var(--primary))",
            color: "#fff",
            fontSize: "18px",
            fontWeight: 700,
            fontFamily: "var(--font-display)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            boxShadow: "0 8px 32px hsl(var(--primary) / 0.35)",
            transition: "opacity 0.15s",
            WebkitTapHighlightColor: "transparent",
            minHeight: "68px",
          }}
          onPointerDown={e => (e.currentTarget.style.opacity = "0.85")}
          onPointerUp={e => (e.currentTarget.style.opacity = "1")}
          onPointerLeave={e => (e.currentTarget.style.opacity = "1")}
        >
          <span style={{ fontSize: "22px" }}>⚡</span>
          I need a lesson NOW
        </button>

        <p style={{
          color: "hsl(var(--muted-foreground))",
          fontSize: "12px",
          margin: "2px 0 8px",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}>
          Instant — no loading, no setup
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ flex: 1, height: "1px", backgroundColor: "hsl(var(--border))" }} />
          <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px" }}>or</span>
          <div style={{ flex: 1, height: "1px", backgroundColor: "hsl(var(--border))" }} />
        </div>

        <button
          onClick={onBrowse}
          style={{
            width: "100%",
            padding: "16px 24px",
            borderRadius: "14px",
            border: "1px solid hsl(var(--border))",
            backgroundColor: "hsl(var(--card))",
            color: "hsl(var(--foreground))",
            fontSize: "16px",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            transition: "opacity 0.15s",
            WebkitTapHighlightColor: "transparent",
            minHeight: "56px",
          }}
          onPointerDown={e => (e.currentTarget.style.opacity = "0.7")}
          onPointerUp={e => (e.currentTarget.style.opacity = "1")}
          onPointerLeave={e => (e.currentTarget.style.opacity = "1")}
        >
          Let me choose my situation →
        </button>
      </div>

      {!isLoggedIn && lessonsLeft > 0 && (
        <p style={{
          marginTop: "24px",
          color: "hsl(var(--muted-foreground))",
          fontSize: "13px",
          lineHeight: 1.6,
        }}>
          {lessonsLeft === FREE_LESSON_LIMIT
            ? `${FREE_LESSON_LIMIT} free AI lessons to try — no account needed.`
            : `${lessonsLeft} free AI lesson${lessonsLeft === 1 ? "" : "s"} remaining.`
          }{" "}
          <button
            onClick={onSignIn}
            style={{
              background: "none",
              border: "none",
              color: "hsl(var(--primary))",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              padding: 0,
              textDecoration: "underline",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            Sign in / Create account
          </button>
        </p>
      )}

      {isLoggedIn && user && (
        <p style={{
          marginTop: "24px",
          color: "hsl(var(--muted-foreground))",
          fontSize: "13px",
          lineHeight: 1.6,
        }}>
          Signed in as <strong style={{ color: "hsl(var(--foreground))" }}>{user.name}</strong>
        </p>
      )}

      <p style={{
        marginTop: isLoggedIn || lessonsLeft === 0 ? "24px" : "12px",
        color: "hsl(var(--muted-foreground))",
        fontSize: "13px",
        lineHeight: 1.6,
        maxWidth: "280px",
      }}>
        Paper and pens only. Works for any age, any subject, any class.
      </p>
    </div>
  );
}
