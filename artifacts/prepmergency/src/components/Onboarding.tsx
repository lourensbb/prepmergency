import { useState, useRef } from "react";

const ONBOARDING_KEY = "prepmergency_onboarded";

function SlideIcon({ index, color }: { index: number; color: string }) {
  const s = 52;
  if (index === 0) {
    return (
      <svg width={s} height={s} viewBox="0 0 52 52" fill="none" aria-hidden="true">
        <rect x="10" y="30" width="32" height="14" rx="4" fill={color} opacity="0.9" />
        <rect x="18" y="16" width="16" height="16" rx="8" fill={color} />
        <rect x="23" y="8" width="6" height="10" rx="3" fill={color} opacity="0.6" />
        <circle cx="20" cy="24" r="2" fill="#fff" opacity="0.8" />
        <circle cx="32" cy="24" r="2" fill="#fff" opacity="0.8" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg width={s} height={s} viewBox="0 0 52 52" fill="none" aria-hidden="true">
        <polygon points="26,6 32,22 48,22 35,32 40,48 26,38 12,48 17,32 4,22 20,22" fill={color} opacity="0.85" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg width={s} height={s} viewBox="0 0 52 52" fill="none" aria-hidden="true">
        <circle cx="26" cy="26" r="20" stroke={color} strokeWidth="4" fill="none" opacity="0.3" />
        <circle cx="26" cy="26" r="12" stroke={color} strokeWidth="4" fill="none" opacity="0.6" />
        <circle cx="26" cy="26" r="5" fill={color} />
      </svg>
    );
  }
  if (index === 3) {
    return (
      <svg width={s} height={s} viewBox="0 0 52 52" fill="none" aria-hidden="true">
        <ellipse cx="26" cy="30" rx="16" ry="14" fill={color} opacity="0.2" stroke={color} strokeWidth="2" />
        <ellipse cx="26" cy="28" rx="10" ry="9" fill={color} opacity="0.5" />
        <rect x="22" y="10" width="8" height="14" rx="4" fill={color} />
        <rect x="20" y="22" width="12" height="4" rx="2" fill={color} opacity="0.7" />
      </svg>
    );
  }
  return (
    <svg width={s} height={s} viewBox="0 0 52 52" fill="none" aria-hidden="true">
      <ellipse cx="26" cy="22" rx="18" ry="16" fill={color} opacity="0.2" stroke={color} strokeWidth="2" />
      <circle cx="18" cy="20" r="3" fill={color} />
      <circle cx="34" cy="20" r="3" fill={color} />
      <path d="M18 28 Q26 36 34 28" stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M26 6 Q30 2 34 6 Q38 10 34 14" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
    </svg>
  );
}

const SLIDES = [
  {
    color: "#FF3C00",
    title: "PrepMergency",
    body: "Emergency lessons for teachers. 60 seconds. No prep needed.",
  },
  {
    color: "#ff8c00",
    title: "AI Lessons",
    body: "Describe your class and get a full paper-and-pen lesson plan instantly.",
  },
  {
    color: "#22c55e",
    title: "26 Missions",
    body: "Pre-built offline classroom activities. No internet? No problem.",
  },
  {
    color: "#818cf8",
    title: "Voice Emergency",
    body: "Speak your situation. Get 3 matched missions in seconds.",
  },
  {
    color: "#a855f7",
    title: "PrepMergency MCQ",
    body: "Turn any topic into a multiplayer quiz with XP and levels.",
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
          right: "16px",
          background: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          borderRadius: "20px",
          color: "hsl(var(--muted-foreground))",
          fontSize: "13px",
          fontWeight: 700,
          cursor: "pointer",
          padding: "6px 14px",
          WebkitTapHighlightColor: "transparent",
          letterSpacing: "0.02em",
        }}
      >
        Skip →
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
          maxWidth: "380px",
          textAlign: "center",
          opacity: exiting ? 0 : 1,
          transform: slideTransform,
          transition: exiting ? "opacity 0.2s ease, transform 0.22s ease" : "none",
          animation: !exiting ? "slideIn 0.28s ease" : "none",
        }}
      >
        {/* SVG icon */}
        <div style={{
          width: "100px",
          height: "100px",
          borderRadius: "28px",
          background: `linear-gradient(145deg, ${slide.color}28, ${slide.color}10)`,
          border: `1.5px solid ${slide.color}40`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "32px",
          boxShadow: `0 0 32px ${slide.color}25`,
        }}>
          <SlideIcon index={step} color={slide.color} />
        </div>

        <h2 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(28px, 7vw, 34px)",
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
          fontSize: "17px",
          lineHeight: 1.65,
          margin: 0,
          maxWidth: "320px",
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
      <div style={{ display: "flex", gap: "12px", width: "100%", maxWidth: "380px" }}>
        {step > 0 && !isLast && (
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
          {isLast ? "Let's go →" : "Next →"}
        </button>
      </div>

      {/* Step counter */}
      <p style={{
        marginTop: "14px",
        fontSize: "13px",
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
