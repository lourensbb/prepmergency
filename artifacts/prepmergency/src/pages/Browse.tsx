import { useState, useEffect, useRef } from "react";
import { useGenerateLesson, type LessonPlan, type GenerateLessonBody } from "@workspace/api-client-react";
import { getRandomOfflineLesson } from "@/lib/offline-library";

function useOnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

type FilterState = GenerateLessonBody;

interface BrowseProps {
  onLessonGenerated: (lesson: LessonPlan, filters: FilterState) => void;
  onChaosMode: () => void;
}

const TIME_OPTIONS: { value: FilterState["timeAvailable"]; label: string }[] = [
  { value: "10", label: "10 min" },
  { value: "20", label: "20 min" },
  { value: "30", label: "30 min" },
  { value: "45", label: "45 min" },
];

const SIZE_OPTIONS: { value: FilterState["classSize"]; label: string; sub: string }[] = [
  { value: "small", label: "Small", sub: "Under 15" },
  { value: "medium", label: "Medium", sub: "15–30" },
  { value: "large", label: "Large", sub: "30+" },
];

const ENERGY_OPTIONS: { value: NonNullable<FilterState["classEnergy"]>; label: string; sub: string }[] = [
  { value: "calm", label: "😌 Calm", sub: "Focused" },
  { value: "normal", label: "⚖️ Normal", sub: "Typical" },
  { value: "high", label: "⚡ High", sub: "Restless" },
];

const GENERATING_STEPS = [
  "Reading your timing…",
  "Building the lesson structure…",
  "Adding the finishing touches…",
];

function FilterChip({
  label,
  sub,
  selected,
  onClick,
}: {
  label: string;
  sub?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: sub ? "14px 8px" : "16px 8px",
        borderRadius: "12px",
        border: selected ? "2px solid hsl(var(--primary))" : "1px solid hsl(var(--border))",
        backgroundColor: selected ? "hsl(var(--primary) / 0.12)" : "hsl(var(--card))",
        color: selected ? "hsl(var(--primary))" : "hsl(var(--foreground))",
        cursor: "pointer",
        transition: "all 0.15s",
        WebkitTapHighlightColor: "transparent",
        textAlign: "center",
        minHeight: "56px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "2px",
      }}
    >
      <span style={{ fontWeight: 600, fontSize: "14px" }}>{label}</span>
      {sub && <span style={{ fontSize: "11px", opacity: 0.7 }}>{sub}</span>}
    </button>
  );
}

function GeneratingScreen() {
  const [activeStep, setActiveStep] = useState(0);
  const [stepVisible, setStepVisible] = useState(true);
  const STEP_DURATION = 2200;
  const FADE_DURATION = 400;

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

export default function Browse({ onLessonGenerated, onChaosMode }: BrowseProps) {
  const [time, setTime] = useState<FilterState["timeAvailable"] | null>(null);
  const [size, setSize] = useState<FilterState["classSize"] | null>(null);
  const [energy, setEnergy] = useState<FilterState["classEnergy"]>("normal");
  const isOnline = useOnlineStatus();
  const scrollRef = useRef<HTMLDivElement>(null);

  const { mutate, isPending } = useGenerateLesson({
    mutation: {
      onSuccess: (data) => {
        onLessonGenerated(data, { timeAvailable: time!, classSize: size!, classEnergy: energy });
      },
      onError: () => {
        const fallback = getRandomOfflineLesson();
        onLessonGenerated(fallback, { timeAvailable: time!, classSize: size! });
      },
    },
  });

  const canGenerate = !!time && !!size;

  const handleGenerate = () => {
    if (!canGenerate || !isOnline) return;
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    mutate({ data: { timeAvailable: time!, classSize: size!, classEnergy: energy } });
  };

  if (isPending) {
    return <GeneratingScreen />;
  }

  return (
    <div ref={scrollRef} style={{ padding: "28px 20px 32px", maxWidth: "480px", margin: "0 auto" }}>
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          style={{
            backgroundColor: "rgba(255, 60, 0, 0.1)",
            border: "1px solid rgba(255, 60, 0, 0.5)",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "20px",
          }}
        >
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "12px",
          }}>
            <span aria-hidden="true" style={{ fontSize: "18px" }}>📶</span>
            <span style={{ fontWeight: 600, fontSize: "14px", color: "hsl(var(--foreground))" }}>
              No internet — AI generation needs a connection
            </span>
          </div>
          <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 12px" }}>
            Try Chaos Mode for an instant lesson — no internet needed.
          </p>
          <button
            onClick={onChaosMode}
            aria-label="Launch Chaos Mode for an instant offline lesson"
            style={{
              width: "100%",
              padding: "14px 20px",
              borderRadius: "10px",
              border: "2px solid hsl(var(--primary))",
              backgroundColor: "hsl(var(--primary))",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 700,
              fontFamily: "var(--font-display)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              minHeight: "52px",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            <span aria-hidden="true">⚡</span>
            Chaos Mode — instant lesson
          </button>
        </div>
      )}

      <h2 style={{
        fontFamily: "var(--font-display)",
        fontSize: "22px",
        fontWeight: 700,
        margin: "0 0 6px",
        color: "hsl(var(--foreground))",
      }}>
        Choose your situation
      </h2>
      <p style={{
        color: "hsl(var(--muted-foreground))",
        fontSize: "14px",
        margin: "0 0 32px",
        lineHeight: 1.5,
      }}>
        {isOnline ? "We'll generate the right activity for you." : "Connect to the internet to use AI generation."}
      </p>

      <div style={{ marginBottom: "28px" }}>
        <p style={{
          fontSize: "13px",
          fontWeight: 600,
          color: "hsl(var(--muted-foreground))",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          margin: "0 0 12px",
        }}>
          How long do you have?
        </p>
        <div style={{ display: "flex", gap: "8px" }}>
          {TIME_OPTIONS.map(({ value, label }) => (
            <FilterChip
              key={value}
              label={label}
              selected={time === value}
              onClick={() => setTime(value)}
            />
          ))}
        </div>
      </div>

      <div style={{ marginBottom: "28px" }}>
        <p style={{
          fontSize: "13px",
          fontWeight: 600,
          color: "hsl(var(--muted-foreground))",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          margin: "0 0 12px",
        }}>
          How many learners?
        </p>
        <div style={{ display: "flex", gap: "8px" }}>
          {SIZE_OPTIONS.map(({ value, label, sub }) => (
            <FilterChip
              key={value}
              label={label}
              sub={sub}
              selected={size === value}
              onClick={() => setSize(value)}
            />
          ))}
        </div>
      </div>

      <div style={{ marginBottom: "36px" }}>
        <p style={{
          fontSize: "13px",
          fontWeight: 600,
          color: "hsl(var(--muted-foreground))",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          margin: "0 0 12px",
        }}>
          Class energy
        </p>
        <div style={{ display: "flex", gap: "8px" }}>
          {ENERGY_OPTIONS.map(({ value, label, sub }) => (
            <FilterChip
              key={value}
              label={label}
              sub={sub}
              selected={energy === value}
              onClick={() => setEnergy(value)}
            />
          ))}
        </div>
      </div>

      <button
        onClick={handleGenerate}
        disabled={!canGenerate || !isOnline}
        aria-label="Generate a lesson plan using AI"
        style={{
          width: "100%",
          padding: "18px 24px",
          borderRadius: "14px",
          border: "none",
          backgroundColor: canGenerate && isOnline ? "hsl(var(--primary))" : "hsl(var(--muted))",
          color: canGenerate && isOnline ? "#fff" : "hsl(var(--muted-foreground))",
          fontSize: "16px",
          fontWeight: 700,
          fontFamily: "var(--font-display)",
          cursor: canGenerate && isOnline ? "pointer" : "not-allowed",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px",
          transition: "all 0.15s",
          boxShadow: canGenerate && isOnline ? "0 8px 24px hsl(var(--primary) / 0.3)" : "none",
          minHeight: "60px",
          WebkitTapHighlightColor: "transparent",
          opacity: !isOnline ? 0.5 : 1,
        }}
      >
        {!isOnline ? (
          <>
            <span aria-hidden="true" style={{ fontSize: "18px" }}>📵</span>
            AI generation needs internet
          </>
        ) : (
          <>
            <span aria-hidden="true" style={{ fontSize: "18px" }}>⚡</span>
            Generate my lesson
          </>
        )}
      </button>

      {!canGenerate && isOnline && (
        <p style={{
          textAlign: "center",
          color: "hsl(var(--muted-foreground))",
          fontSize: "13px",
          marginTop: "12px",
        }}>
          Choose a time and class size to continue
        </p>
      )}
    </div>
  );
}
