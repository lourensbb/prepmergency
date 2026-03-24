import { useState, useEffect } from "react";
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
  { value: "mixed", label: "🌀 Mixed", sub: "Varied" },
  { value: "wired", label: "⚡ Wired", sub: "Restless" },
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

export default function Browse({ onLessonGenerated }: BrowseProps) {
  const [time, setTime] = useState<FilterState["timeAvailable"] | null>(null);
  const [size, setSize] = useState<FilterState["classSize"] | null>(null);
  const [energy, setEnergy] = useState<FilterState["classEnergy"] | null>(null);
  const isOnline = useOnlineStatus();

  const { mutate, isPending } = useGenerateLesson({
    mutation: {
      onSuccess: (data) => {
        onLessonGenerated(data, { timeAvailable: time!, classSize: size!, classEnergy: energy ?? undefined });
      },
      onError: () => {
        const fallback = getRandomOfflineLesson();
        onLessonGenerated(fallback, { timeAvailable: time!, classSize: size! });
      },
    },
  });

  const canGenerate = !!time && !!size;

  const handleGenerate = () => {
    if (!canGenerate) return;
    if (!isOnline) {
      const fallback = getRandomOfflineLesson();
      onLessonGenerated(fallback, { timeAvailable: time!, classSize: size!, classEnergy: energy ?? undefined });
      return;
    }
    mutate({ data: { timeAvailable: time!, classSize: size!, classEnergy: energy ?? undefined } });
  };

  return (
    <div style={{ padding: "28px 20px 32px", maxWidth: "480px", margin: "0 auto" }}>
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          style={{
            backgroundColor: "rgba(255, 60, 0, 0.12)",
            border: "1px solid rgba(255, 60, 0, 0.4)",
            borderRadius: "10px",
            padding: "10px 14px",
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "13px",
            color: "hsl(var(--foreground))",
          }}
        >
          <span aria-hidden="true">📶</span>
          <span>You're offline — generating will use an instant offline activity instead.</span>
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
        We'll generate the right activity for you.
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
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}>
          Class energy
          <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: "12px", opacity: 0.7 }}>(optional)</span>
        </p>
        <div style={{ display: "flex", gap: "8px" }}>
          {ENERGY_OPTIONS.map(({ value, label, sub }) => (
            <FilterChip
              key={value}
              label={label}
              sub={sub}
              selected={energy === value}
              onClick={() => setEnergy(energy === value ? null : value)}
            />
          ))}
        </div>
      </div>

      <button
        onClick={handleGenerate}
        disabled={!canGenerate || isPending}
        style={{
          width: "100%",
          padding: "18px 24px",
          borderRadius: "14px",
          border: "none",
          backgroundColor: canGenerate ? "hsl(var(--primary))" : "hsl(var(--muted))",
          color: canGenerate ? "#fff" : "hsl(var(--muted-foreground))",
          fontSize: "16px",
          fontWeight: 700,
          fontFamily: "var(--font-display)",
          cursor: canGenerate && !isPending ? "pointer" : "not-allowed",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px",
          transition: "all 0.15s",
          boxShadow: canGenerate ? "0 8px 24px hsl(var(--primary) / 0.3)" : "none",
          minHeight: "60px",
          WebkitTapHighlightColor: "transparent",
        }}
      >
        {isPending ? (
          <>
            <span style={{ fontSize: "18px", animation: "spin 1s linear infinite" }}>⏳</span>
            Generating your lesson…
          </>
        ) : !isOnline ? (
          <>
            <span style={{ fontSize: "18px" }}>📶</span>
            Use offline activity
          </>
        ) : (
          <>
            <span style={{ fontSize: "18px" }}>⚡</span>
            Generate my lesson
          </>
        )}
      </button>

      {!canGenerate && (
        <p style={{
          textAlign: "center",
          color: "hsl(var(--muted-foreground))",
          fontSize: "13px",
          marginTop: "12px",
        }}>
          Choose a time and class size to continue
        </p>
      )}

      {isPending && (
        <p style={{
          textAlign: "center",
          color: "hsl(var(--muted-foreground))",
          fontSize: "13px",
          marginTop: "12px",
        }}>
          Building your lesson plan… usually takes 10–20 seconds.
        </p>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
