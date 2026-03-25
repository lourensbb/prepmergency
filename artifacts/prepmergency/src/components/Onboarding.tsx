import { useState, useRef } from "react";

const ONBOARDING_KEY = "prepmergency_onboarded";

const SLIDES = [
  {
    emoji: "🚨",
    emojiColor: "#FF3C00",
    title: "Welcome to PrepMergency!",
    body: "The emergency lesson generator for teachers. When class goes sideways — we've got you covered in under 60 seconds.",
  },
  {
    emoji: "⚡",
    emojiColor: "#ff8c00",
    title: "One tap. Instant lesson.",
    body: "Hit the big orange button and our AI generates a full classroom activity instantly. Paper and pens only — any age, any subject.",
  },
  {
    emoji: "🎤",
    emojiColor: "#22c55e",
    title: "Speak your emergency",
    body: 'Tap "Voice Emergency" and describe your situation out loud. AI listens and picks the 3 best missions for your exact situation.',
  },
  {
    emoji: "📚",
    emojiColor: "#818cf8",
    title: "26 Missions. Always ready.",
    body: "No internet? No problem. Browse 26 pre-built offline activities in the Missions tab and build your personal lesson library.",
  },
];

interface OnboardingProps {
  onDone: () => void;
}

export default function Onboarding({ onDone }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [exiting, setExiting] = useState<"left" | "right" | null>(null);
  const touchStartX = useRef<number | null>(null);

  const slide = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  const completeOnboarding = () => {
    localStorage.setItem(ONBOARDING_KEY, "1");
    onDone();
  };

  const goTo = (next: number, dir: "left" | "right") => {
    setExiting(dir);
    setTimeout(() => {
      setStep(next);
      setExiting(null);
    }, 220);
  };

  const handleNext = () => {
    if (isLast) {
      completeOnboarding();
    } else {
      goTo(step + 1, "left");
    }
  };

  const handleBack = () => {
    if (step > 0) goTo(step - 1, "right");
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0 && !isLast) goTo(step + 1, "left");
    else if (dx > 0 && step > 0) goTo(step - 1, "right");
  };

  const slideTransform = exiting === "left"
    ? "translateX(-60px)"
    : exiting === "right"
    ? "translateX(60px)"
    : "translateX(0)";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "hsl(var(--background))",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "28px 28px 40px",
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(40px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      {/* Skip */}
      <button
        onClick={completeOnboarding}
        style={{
          position: "absolute",
          top: "20px",
          right: "20px",
          background: "none",
          border: "none",
          color: "hsl(var(--muted-foreground))",
          fontSize: "13px",
          fontWeight: 600,
          cursor: "pointer",
          padding: "8px 12px",
          WebkitTapHighlightColor: "transparent",
          opacity: 0.7,
        }}
      >
        Skip
      </button>

      {/* Slide content */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          maxWidth: "340px",
          textAlign: "center",
          opacity: exiting ? 0 : 1,
          transform: slideTransform,
          transition: exiting ? "opacity 0.2s ease, transform 0.22s ease" : "none",
          animation: !exiting ? "slideIn 0.28s ease" : "none",
        }}
      >
        {/* Emoji icon */}
        <div style={{
          width: "100px",
          height: "100px",
          borderRadius: "28px",
          background: `linear-gradient(145deg, ${slide.emojiColor}28, ${slide.emojiColor}10)`,
          border: `1.5px solid ${slide.emojiColor}40`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "52px",
          marginBottom: "32px",
          boxShadow: `0 0 32px ${slide.emojiColor}25`,
        }}>
          {slide.emoji}
        </div>

        <h2 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(24px, 7vw, 30px)",
          fontWeight: 800,
          lineHeight: 1.1,
          margin: "0 0 14px",
          letterSpacing: "-0.02em",
          color: "hsl(var(--foreground))",
        }}>
          {slide.title}
        </h2>

        <p style={{
          color: "hsl(var(--muted-foreground))",
          fontSize: "15px",
          lineHeight: 1.65,
          margin: 0,
          maxWidth: "280px",
        }}>
          {slide.body}
        </p>
      </div>

      {/* Progress dots */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "28px" }}>
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => { if (i !== step) goTo(i, i > step ? "left" : "right"); }}
            style={{
              width: i === step ? "24px" : "8px",
              height: "8px",
              borderRadius: "4px",
              border: "none",
              background: i === step ? "hsl(var(--primary))" : "hsl(var(--border))",
              cursor: "pointer",
              padding: 0,
              transition: "width 0.25s ease, background 0.2s",
              WebkitTapHighlightColor: "transparent",
            }}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Navigation buttons */}
      <div style={{ display: "flex", gap: "12px", width: "100%", maxWidth: "340px" }}>
        {step > 0 && (
          <button
            onClick={handleBack}
            style={{
              flex: "0 0 52px",
              height: "52px",
              borderRadius: "14px",
              border: "1px solid hsl(var(--border))",
              background: "hsl(var(--card))",
              color: "hsl(var(--muted-foreground))",
              fontSize: "18px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              WebkitTapHighlightColor: "transparent",
            }}
            aria-label="Back"
          >
            ←
          </button>
        )}
        <button
          onClick={handleNext}
          style={{
            flex: 1,
            height: "52px",
            borderRadius: "14px",
            border: "none",
            background: "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
            color: "#fff",
            fontSize: "16px",
            fontWeight: 700,
            fontFamily: "var(--font-display)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            letterSpacing: "-0.01em",
            boxShadow: "0 4px 20px hsl(var(--primary)/0.35)",
            WebkitTapHighlightColor: "transparent",
            transition: "transform 0.1s",
          }}
          onPointerDown={e => { e.currentTarget.style.transform = "scale(0.97)"; }}
          onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
          onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
        >
          {isLast ? (
            <>⚡ Get started!</>
          ) : (
            <>Next →</>
          )}
        </button>
      </div>

      {/* Step counter */}
      <p style={{
        marginTop: "14px",
        fontSize: "11px",
        color: "hsl(var(--muted-foreground))",
        opacity: 0.5,
        letterSpacing: "0.06em",
      }}>
        {step + 1} / {SLIDES.length}
      </p>
    </div>
  );
}

export { ONBOARDING_KEY };
