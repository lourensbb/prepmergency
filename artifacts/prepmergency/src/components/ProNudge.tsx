const SESSION_KEY = "pm_pronudge_shown";
const SAVE_SESSION_KEY = "pm_savenudge_shown";

interface ProNudgeProps {
  lessonCount: number;
  onUpgrade: () => void;
  onDismiss: () => void;
}

interface SaveNudgeProps {
  onUpgrade: () => void;
  onDismiss: () => void;
}

const MESSAGES: Record<number, { headline: string; sub: string }> = {
  3: {
    headline: "You're on a roll!",
    sub: "You've generated 3 lessons. Teachers who go Pro never look back.",
  },
  8: {
    headline: "PrepMergency Pro is made for you.",
    sub: "8 lessons in — you're exactly who Pro was built for. Unlimited, forever.",
  },
};

export function shouldShowNudge(lessonCount: number): boolean {
  if (lessonCount !== 3 && lessonCount !== 8) return false;
  try {
    const shown = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "[]") as number[];
    return !shown.includes(lessonCount);
  } catch {
    return false;
  }
}

export function shouldShowSaveNudge(): boolean {
  try {
    return sessionStorage.getItem(SAVE_SESSION_KEY) !== "1";
  } catch {
    return false;
  }
}

function markNudgeShown(lessonCount: number) {
  try {
    const shown = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "[]") as number[];
    shown.push(lessonCount);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(shown));
  } catch {}
}

function markSaveNudgeShown() {
  try { sessionStorage.setItem(SAVE_SESSION_KEY, "1"); } catch {}
}

const CAIUS_SUBSCRIBE = `${import.meta.env.BASE_URL}caius-subscribe.png`;

export function SaveNudge({ onUpgrade, onDismiss }: SaveNudgeProps) {
  markSaveNudgeShown();

  return (
    <>
      <div
        onClick={onDismiss}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 70,
          background: "rgba(0,0,0,0.4)",
        }}
      />
      <div style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 71,
        background: "hsl(var(--card))",
        borderTop: "1px solid hsl(var(--border))",
        borderRadius: "20px 20px 0 0",
        overflow: "hidden",
        maxWidth: "480px",
        margin: "0 auto",
      }}>
        {/* Caius banner */}
        <div style={{ position: "relative", height: "120px", overflow: "hidden" }}>
          <img
            src={CAIUS_SUBSCRIBE}
            alt="Caius says: It is time — you have to subscribe to get the full benefits"
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 15%", display: "block" }}
          />
          <div style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, transparent 40%, hsl(var(--card)) 100%)",
          }} />
        </div>
        <div style={{ padding: "0 24px 36px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
          <div style={{ flex: 1 }}>
            <p style={{
              margin: "0 0 4px",
              fontFamily: "var(--font-display)",
              fontSize: "18px",
              fontWeight: 800,
              color: "hsl(var(--foreground))",
              letterSpacing: "-0.02em",
            }}>
              Lesson saved to your library!
            </p>
            <p style={{
              margin: 0,
              fontSize: "13px",
              color: "hsl(var(--muted-foreground))",
              lineHeight: 1.5,
            }}>
              Get Promoted to unlock unlimited saves, lesson history, and your personal lesson library — synced across devices.
            </p>
          </div>
          <button
            onClick={onDismiss}
            style={{
              background: "none",
              border: "none",
              color: "hsl(var(--muted-foreground))",
              fontSize: "20px",
              cursor: "pointer",
              padding: "0 0 0 12px",
              flexShrink: 0,
              WebkitTapHighlightColor: "transparent",
              lineHeight: 1,
            }}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <button
            onClick={onUpgrade}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: "12px",
              border: "none",
              background: "linear-gradient(135deg, hsl(22 100% 60%), hsl(10 100% 50%))",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 700,
              fontFamily: "var(--font-display)",
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            Get Promoted — from R599 / year
          </button>
          <button
            onClick={onDismiss}
            style={{
              background: "none",
              border: "none",
              color: "hsl(var(--muted-foreground))",
              fontSize: "13px",
              cursor: "pointer",
              padding: "6px",
              WebkitTapHighlightColor: "transparent",
              textAlign: "center",
            }}
          >
            Maybe later
          </button>
        </div>
        </div>{/* end inner padding div */}
      </div>
    </>
  );
}

export default function ProNudge({ lessonCount, onUpgrade, onDismiss }: ProNudgeProps) {
  const msg = MESSAGES[lessonCount] ?? MESSAGES[3];

  markNudgeShown(lessonCount);

  return (
    <>
      <div
        onClick={onDismiss}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 70,
          background: "rgba(0,0,0,0.4)",
        }}
      />
      <div style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 71,
        background: "hsl(var(--card))",
        borderTop: "1px solid hsl(var(--border))",
        borderRadius: "20px 20px 0 0",
        overflow: "hidden",
        maxWidth: "480px",
        margin: "0 auto",
      }}>
        {/* Caius banner */}
        <div style={{ position: "relative", height: "120px", overflow: "hidden" }}>
          <img
            src={CAIUS_SUBSCRIBE}
            alt="Caius says: It is time — you have to subscribe to get the full benefits"
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 15%", display: "block" }}
          />
          <div style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, transparent 40%, hsl(var(--card)) 100%)",
          }} />
        </div>
        <div style={{ padding: "0 24px 36px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
          <div style={{ flex: 1 }}>
            <p style={{
              margin: "0 0 4px",
              fontFamily: "var(--font-display)",
              fontSize: "18px",
              fontWeight: 800,
              color: "hsl(var(--foreground))",
              letterSpacing: "-0.02em",
            }}>
              {msg.headline}
            </p>
            <p style={{
              margin: 0,
              fontSize: "13px",
              color: "hsl(var(--muted-foreground))",
              lineHeight: 1.5,
            }}>
              {msg.sub}
            </p>
          </div>
          <button
            onClick={onDismiss}
            style={{
              background: "none",
              border: "none",
              color: "hsl(var(--muted-foreground))",
              fontSize: "20px",
              cursor: "pointer",
              padding: "0 0 0 12px",
              flexShrink: 0,
              WebkitTapHighlightColor: "transparent",
              lineHeight: 1,
            }}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <button
            onClick={onUpgrade}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: "12px",
              border: "none",
              background: "linear-gradient(135deg, hsl(22 100% 60%), hsl(10 100% 50%))",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 700,
              fontFamily: "var(--font-display)",
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            Get Promoted — from R599 / year
          </button>
          <button
            onClick={onDismiss}
            style={{
              background: "none",
              border: "none",
              color: "hsl(var(--muted-foreground))",
              fontSize: "13px",
              cursor: "pointer",
              padding: "6px",
              WebkitTapHighlightColor: "transparent",
              textAlign: "center",
            }}
          >
            Maybe later
          </button>
        </div>
        </div>{/* end inner padding div */}
      </div>
    </>
  );
}
