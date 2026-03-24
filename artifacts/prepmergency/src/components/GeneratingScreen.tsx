import { useState, useEffect } from "react";

const GENERATING_STEPS = [
  "Reading your timing…",
  "Building the lesson structure…",
  "Adding the finishing touches…",
];

const STEP_DURATION = 2200;
const FADE_DURATION = 400;

export default function GeneratingScreen() {
  const [activeStep, setActiveStep] = useState(0);
  const [stepVisible, setStepVisible] = useState(true);

  useEffect(() => {
    let step = 0;
    let mounted = true;

    const advance = () => {
      if (!mounted) return;
      setStepVisible(false);
      setTimeout(() => {
        if (!mounted) return;
        step = (step + 1) % GENERATING_STEPS.length;
        setActiveStep(step);
        setStepVisible(true);
        setTimeout(advance, STEP_DURATION);
      }, FADE_DURATION);
    };

    const initial = setTimeout(advance, STEP_DURATION);
    return () => {
      mounted = false;
      clearTimeout(initial);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Generating your lesson plan"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        padding: "40px 32px",
        textAlign: "center",
      }}
    >
      <div style={{
        width: "72px",
        height: "72px",
        borderRadius: "20px",
        backgroundColor: "hsl(var(--primary) / 0.15)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: "32px",
        animation: "gen-pulse 2s ease-in-out infinite",
      }}>
        <span style={{ fontSize: "32px" }}>⚡</span>
      </div>

      <h2 style={{
        fontFamily: "var(--font-display)",
        fontSize: "22px",
        fontWeight: 700,
        color: "hsl(var(--foreground))",
        margin: "0 0 8px",
      }}>
        Building your lesson…
      </h2>
      <p style={{
        fontSize: "13px",
        color: "hsl(var(--muted-foreground))",
        margin: "0 0 36px",
      }}>
        Usually takes 10–20 seconds
      </p>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        width: "100%",
        maxWidth: "300px",
      }}>
        {GENERATING_STEPS.map((step, idx) => {
          const isActive = idx === activeStep;
          const isPast = idx < activeStep;
          const isVisible = isActive ? stepVisible : isPast;
          return (
            <div
              key={step}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                opacity: isVisible ? 1 : 0.25,
                transform: isActive && stepVisible ? "translateY(0)" : isActive ? "translateY(6px)" : "translateY(0)",
                transition: `opacity ${FADE_DURATION}ms ease, transform ${FADE_DURATION}ms ease`,
              }}
            >
              <span style={{
                width: "24px",
                height: "24px",
                borderRadius: "50%",
                backgroundColor: isPast ? "hsl(var(--primary) / 0.2)" : isActive ? "hsl(var(--primary) / 0.15)" : "transparent",
                border: `2px solid ${isPast || isActive ? "hsl(var(--primary))" : "hsl(var(--border))"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                fontSize: "11px",
                color: "hsl(var(--primary))",
                fontWeight: 800,
                transition: "all 0.3s ease",
              }}>
                {isPast ? "✓" : idx + 1}
              </span>
              <span style={{
                fontSize: "15px",
                fontWeight: isActive ? 600 : 500,
                color: isActive ? "hsl(var(--foreground))" : isPast ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                transition: "color 0.3s ease",
                textAlign: "left",
              }}>
                {step}
              </span>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes gen-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.06); opacity: 0.85; }
        }
      `}</style>
    </div>
  );
}
