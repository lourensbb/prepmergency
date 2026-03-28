import { useState, useEffect, useRef } from "react";
import MascotSlot from "./MascotSlot";

const GENERATING_STEPS = [
  "Reading your timing…",
  "Building the lesson structure…",
  "Adding the finishing touches…",
];

const STEP_DURATION = 2200;
const FADE_DURATION = 400;

const VIDEO_SRC = `${import.meta.env.BASE_URL}caius-encouragement.mp4`;

export default function GeneratingScreen() {
  const [activeStep, setActiveStep] = useState(0);
  const [stepVisible, setStepVisible] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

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

  const mood = activeStep === 0 ? "idle" : activeStep === 1 ? "thinking" : "happy";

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
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background glow */}
      <div style={{
        position: "absolute",
        top: "20%",
        left: "50%",
        transform: "translateX(-50%)",
        width: "280px",
        height: "280px",
        borderRadius: "50%",
        background: "radial-gradient(ellipse, hsl(var(--primary) / 0.08) 0%, transparent 70%)",
        pointerEvents: "none",
        animation: "glow-pulse 3s ease-in-out infinite",
      }} />

      {/* Mascot slot — swap for owner's character */}
      <div style={{ position: "relative", marginBottom: "20px" }}>
        <MascotSlot mood={mood} size={110} />
      </div>

      <h2 style={{
        fontFamily: "var(--font-display)",
        fontSize: "24px",
        fontWeight: 800,
        color: "hsl(var(--foreground))",
        margin: "0 0 6px",
        letterSpacing: "-0.02em",
      }}>
        Building your lesson…
      </h2>
      <p style={{
        fontSize: "13px",
        color: "hsl(var(--muted-foreground))",
        margin: "0 0 40px",
        opacity: 0.8,
      }}>
        Usually takes 10–20 seconds
      </p>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        width: "100%",
        maxWidth: "280px",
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
                opacity: isVisible ? 1 : 0.2,
                transform: isActive && stepVisible ? "translateY(0)" : isActive ? "translateY(6px)" : "translateY(0)",
                transition: `opacity ${FADE_DURATION}ms ease, transform ${FADE_DURATION}ms ease`,
              }}
            >
              <span style={{
                flexShrink: 0,
                width: "26px",
                height: "26px",
                borderRadius: "50%",
                background: isPast
                  ? "hsl(var(--primary) / 0.25)"
                  : isActive
                    ? "hsl(var(--primary) / 0.15)"
                    : "transparent",
                border: `1.5px solid ${isPast || isActive ? "hsl(var(--primary))" : "hsl(var(--border))"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "13px",
                color: "hsl(var(--primary))",
                fontWeight: 800,
                transition: "all 0.3s ease",
              }}>
                {isPast ? "✓" : idx + 1}
              </span>
              <span style={{
                fontSize: "14px",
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

      {/* Caius encouragement video — plays while teacher waits */}
      <div style={{
        marginTop: "32px",
        width: "100%",
        maxWidth: "260px",
        borderRadius: "16px",
        overflow: "hidden",
        position: "relative",
        boxShadow: "0 2px 16px hsl(24 30% 50% / 0.12)",
      }}>
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          autoPlay
          muted
          loop
          playsInline
          style={{ width: "100%", display: "block", maxHeight: "220px", objectFit: "cover" }}
        />
        <div style={{
          position: "absolute",
          bottom: "8px",
          left: "10px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}>
          <img
            src={`${import.meta.env.BASE_URL}caius-dent.jpg`}
            alt="Caius"
            style={{ width: "22px", height: "22px", borderRadius: "50%", objectFit: "cover", objectPosition: "center 10%", border: "1.5px solid rgba(255,255,255,0.6)" }}
          />
          <span style={{
            fontSize: "11px",
            fontWeight: 700,
            color: "#fff",
            textShadow: "0 1px 4px rgba(0,0,0,0.6)",
          }}>
            Caius Dent
          </span>
        </div>
      </div>

      <style>{`
        @keyframes glow-pulse {
          0%, 100% { opacity: 0.6; transform: translateX(-50%) scale(1); }
          50% { opacity: 1; transform: translateX(-50%) scale(1.1); }
        }
      `}</style>
    </div>
  );
}
