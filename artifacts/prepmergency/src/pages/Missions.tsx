import { useState } from "react";
import { STANDARD_MISSIONS, DUAL_TECH_MISSIONS, type StandardMission, type DualTechMission } from "@/lib/missions-library";

type ModeType = "standard" | "dual-tech";
type Screen = "landing" | "list" | "card" | "number-picker";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{
      fontSize: "13px",
      fontWeight: 800,
      letterSpacing: "0.12em",
      textTransform: "uppercase",
      color: "hsl(var(--muted-foreground))",
      margin: "0 0 8px",
    }}>
      {children}
    </p>
  );
}

function CheckItem({
  text,
  checked,
  onToggle,
}: {
  text: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        width: "100%",
        textAlign: "left",
        background: checked
          ? "hsl(var(--primary) / 0.08)"
          : "hsl(var(--card))",
        border: checked
          ? "1.5px solid hsl(var(--primary) / 0.4)"
          : "1.5px solid hsl(var(--border))",
        borderRadius: "12px",
        padding: "12px 14px",
        cursor: "pointer",
        WebkitTapHighlightColor: "transparent",
        transition: "all 0.15s",
      }}
    >
      <div style={{
        flexShrink: 0,
        width: "22px",
        height: "22px",
        borderRadius: "6px",
        border: checked ? "none" : "2px solid hsl(var(--border))",
        background: checked
          ? "linear-gradient(160deg, hsl(22 100% 62%), hsl(14 100% 54%))"
          : "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.15s",
      }}>
        {checked && (
          <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
            <path d="M1 4L4.5 7.5L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <span style={{
        fontSize: "14px",
        lineHeight: 1.45,
        color: checked ? "hsl(var(--primary))" : "hsl(var(--foreground))",
        fontWeight: checked ? 600 : 400,
        textDecoration: checked ? "line-through" : "none",
        opacity: checked ? 0.75 : 1,
      }}>
        {text}
      </span>
    </button>
  );
}

function StandardMissionCard({
  mission,
  total,
  onPrev,
  onNext,
  onBack,
  fromBrowse,
}: {
  mission: StandardMission;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onBack: () => void;
  fromBrowse: boolean;
}) {
  const [checked, setChecked] = useState<[boolean, boolean]>([false, false]);

  const toggleCheck = (i: 0 | 1) => {
    setChecked((prev) => {
      const next: [boolean, boolean] = [...prev] as [boolean, boolean];
      next[i] = !next[i];
      return next;
    });
  };

  return (
    <div style={{ padding: "16px 18px 32px", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "18px",
      }}>
        <button
          onClick={onBack}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: "hsl(var(--card))",
            border: "1.5px solid hsl(var(--border))",
            borderRadius: "10px",
            padding: "7px 12px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: 700,
            color: "hsl(var(--muted-foreground))",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          ← Back to list
        </button>
        <span style={{
          fontSize: "13px",
          fontWeight: 700,
          color: "hsl(var(--muted-foreground))",
          letterSpacing: "0.04em",
        }}>
          Mission {mission.number} of {total}
        </span>
      </div>

      <div style={{
        background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
        border: "1.5px solid hsl(var(--border))",
        borderRadius: "20px",
        overflow: "hidden",
        marginBottom: "12px",
      }}>
        <div style={{
          height: "3px",
          background: "linear-gradient(90deg, hsl(22 100% 62%), hsl(14 100% 54%))",
        }} />

        <div style={{ padding: "20px 20px 24px" }}>
          <h2 style={{
            fontFamily: "var(--font-display)",
            fontSize: "22px",
            fontWeight: 900,
            margin: "0 0 20px",
            color: "hsl(var(--foreground))",
            letterSpacing: "-0.02em",
            lineHeight: 1.2,
          }}>
            <span style={{ color: "hsl(var(--primary))" }}>Mission {mission.number}:</span>{" "}
            {mission.title}
          </h2>

          <div style={{ marginBottom: "20px" }}>
            <SectionLabel>The Mission</SectionLabel>
            <p style={{
              fontSize: "15px",
              lineHeight: 1.65,
              color: "hsl(var(--foreground))",
              margin: 0,
              background: "hsl(var(--background) / 0.4)",
              borderRadius: "12px",
              padding: "14px 16px",
              border: "1px solid hsl(var(--border) / 0.5)",
            }}>
              {mission.mission}
            </p>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <SectionLabel>New Word</SectionLabel>
            <div style={{
              background: "hsl(var(--primary) / 0.06)",
              border: "1.5px solid hsl(var(--primary) / 0.2)",
              borderRadius: "12px",
              padding: "14px 16px",
            }}>
              <span style={{
                fontFamily: "var(--font-display)",
                fontSize: "17px",
                fontWeight: 800,
                color: "hsl(var(--primary))",
                letterSpacing: "-0.01em",
              }}>
                {mission.newWord.word}
              </span>
              <p style={{
                fontSize: "13px",
                lineHeight: 1.5,
                color: "hsl(var(--muted-foreground))",
                margin: "4px 0 0",
              }}>
                {mission.newWord.definition}
              </p>
            </div>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <SectionLabel>Checklist</SectionLabel>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <CheckItem text={mission.checklist[0]} checked={checked[0]} onToggle={() => toggleCheck(0)} />
              <CheckItem text={mission.checklist[1]} checked={checked[1]} onToggle={() => toggleCheck(1)} />
            </div>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <SectionLabel>Praise Line</SectionLabel>
            <div style={{
              background: "rgba(34, 197, 94, 0.06)",
              border: "1.5px solid rgba(34, 197, 94, 0.25)",
              borderRadius: "12px",
              padding: "14px 16px",
              display: "flex",
              alignItems: "flex-start",
              gap: "10px",
            }}>
              <span style={{ flexShrink: 0, marginTop: "1px", width: "18px", height: "18px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2 L9.5 6 L14 6 L10.5 9 L12 13 L8 10.5 L4 13 L5.5 9 L2 6 L6.5 6 Z" fill="hsl(var(--primary))" opacity="0.7"/></svg>
              </span>
              <p style={{
                fontSize: "14px",
                lineHeight: 1.55,
                color: "hsl(var(--foreground))",
                margin: 0,
                fontStyle: "italic",
                fontWeight: 500,
              }}>
                "{mission.praise}"
              </p>
            </div>
          </div>

          <div>
            <SectionLabel>Closing Ritual</SectionLabel>
            <div style={{
              background: "hsl(var(--muted))",
              borderRadius: "12px",
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>
              <p style={{
                fontSize: "14px",
                fontWeight: 700,
                color: "hsl(var(--foreground))",
                margin: 0,
              }}>
                Show me fingers out of 5!
              </p>
            </div>
          </div>
        </div>
      </div>

      <div style={{
        display: "flex",
        gap: "10px",
        marginTop: "16px",
      }}>
        <button
          onClick={onPrev}
          disabled={mission.number === 1}
          style={{
            flex: 1,
            padding: "14px",
            borderRadius: "14px",
            border: "1.5px solid hsl(var(--border))",
            background: "hsl(var(--card))",
            color: mission.number === 1 ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))",
            fontSize: "14px",
            fontWeight: 700,
            cursor: mission.number === 1 ? "default" : "pointer",
            opacity: mission.number === 1 ? 0.4 : 1,
            WebkitTapHighlightColor: "transparent",
            transition: "all 0.15s",
          }}
        >
          ← Previous
        </button>
        <button
          onClick={onNext}
          disabled={mission.number === total}
          style={{
            flex: 1,
            padding: "14px",
            borderRadius: "14px",
            border: "none",
            background: mission.number === total
              ? "hsl(var(--muted))"
              : "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
            color: mission.number === total ? "hsl(var(--muted-foreground))" : "#fff",
            fontSize: "14px",
            fontWeight: 700,
            cursor: mission.number === total ? "default" : "pointer",
            opacity: mission.number === total ? 0.4 : 1,
            WebkitTapHighlightColor: "transparent",
            transition: "all 0.15s",
          }}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

function DualTechCard({
  mission,
  total,
  onPrev,
  onNext,
  onBack,
  fromBrowse,
}: {
  mission: DualTechMission;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onBack: () => void;
  fromBrowse: boolean;
}) {
  return (
    <div style={{ padding: "16px 18px 32px", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "18px",
      }}>
        <button
          onClick={onBack}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: "hsl(var(--card))",
            border: "1.5px solid hsl(var(--border))",
            borderRadius: "10px",
            padding: "7px 12px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: 700,
            color: "hsl(var(--muted-foreground))",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          ← Back to list
        </button>
        <span style={{
          fontSize: "13px",
          fontWeight: 700,
          color: "hsl(var(--muted-foreground))",
          letterSpacing: "0.04em",
        }}>
          Dual-Tech {mission.number} of {total}
        </span>
      </div>

      <div style={{
        background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
        border: "1.5px solid hsl(var(--border))",
        borderRadius: "20px",
        overflow: "hidden",
        marginBottom: "12px",
      }}>
        <div style={{
          height: "3px",
          background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
        }} />

        <div style={{ padding: "20px 20px 24px" }}>
          <h2 style={{
            fontFamily: "var(--font-display)",
            fontSize: "22px",
            fontWeight: 900,
            margin: "0 0 22px",
            color: "hsl(var(--foreground))",
            letterSpacing: "-0.02em",
            lineHeight: 1.2,
          }}>
            <span style={{ color: "#8b5cf6" }}>Dual-Tech {mission.number}:</span>{" "}
            {mission.title}
          </h2>

          <div style={{ marginBottom: "16px" }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "10px",
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
              <SectionLabel>Base Mode (No-Tech)</SectionLabel>
            </div>
            <p style={{
              fontSize: "15px",
              lineHeight: 1.65,
              color: "hsl(var(--foreground))",
              margin: 0,
              background: "hsl(var(--background) / 0.4)",
              borderRadius: "12px",
              padding: "14px 16px",
              border: "1px solid hsl(var(--border) / 0.5)",
            }}>
              {mission.baseMode}
            </p>
          </div>

          <div style={{
            height: "1px",
            background: "hsl(var(--border))",
            margin: "20px 0",
            opacity: 0.5,
          }} />

          <div>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "10px",
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
              <SectionLabel>Tech Upgrade</SectionLabel>
            </div>
            <p style={{
              fontSize: "15px",
              lineHeight: 1.65,
              color: "hsl(var(--foreground))",
              margin: 0,
              background: "rgba(139, 92, 246, 0.06)",
              borderRadius: "12px",
              padding: "14px 16px",
              border: "1.5px solid rgba(139, 92, 246, 0.2)",
            }}>
              {mission.techUpgrade}
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
        <button
          onClick={onPrev}
          disabled={mission.number === 1}
          style={{
            flex: 1,
            padding: "14px",
            borderRadius: "14px",
            border: "1.5px solid hsl(var(--border))",
            background: "hsl(var(--card))",
            color: mission.number === 1 ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))",
            fontSize: "14px",
            fontWeight: 700,
            cursor: mission.number === 1 ? "default" : "pointer",
            opacity: mission.number === 1 ? 0.4 : 1,
            WebkitTapHighlightColor: "transparent",
            transition: "all 0.15s",
          }}
        >
          ← Previous
        </button>
        <button
          onClick={onNext}
          disabled={mission.number === total}
          style={{
            flex: 1,
            padding: "14px",
            borderRadius: "14px",
            border: "none",
            background: mission.number === total
              ? "hsl(var(--muted))"
              : "linear-gradient(160deg, #6366f1, #8b5cf6)",
            color: mission.number === total ? "hsl(var(--muted-foreground))" : "#fff",
            fontSize: "14px",
            fontWeight: 700,
            cursor: mission.number === total ? "default" : "pointer",
            opacity: mission.number === total ? 0.4 : 1,
            WebkitTapHighlightColor: "transparent",
            transition: "all 0.15s",
          }}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

function MissionListItem({
  label,
  title,
  onClick,
  accentColor,
}: {
  label: string;
  title: string;
  onClick: () => void;
  accentColor: string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "14px",
        width: "100%",
        textAlign: "left",
        background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
        border: "1.5px solid hsl(var(--border))",
        borderRadius: "14px",
        padding: "14px 16px",
        cursor: "pointer",
        WebkitTapHighlightColor: "transparent",
        marginBottom: "8px",
        transition: "all 0.12s",
      }}
    >
      <div style={{
        flexShrink: 0,
        width: "36px",
        height: "36px",
        borderRadius: "10px",
        background: accentColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "13px",
        fontWeight: 800,
        color: "#fff",
        fontFamily: "var(--font-display)",
        letterSpacing: "-0.01em",
      }}>
        {label}
      </div>
      <span style={{
        fontSize: "15px",
        fontWeight: 600,
        color: "hsl(var(--foreground))",
        lineHeight: 1.3,
        flex: 1,
      }}>
        {title}
      </span>
      <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "16px" }}>›</span>
    </button>
  );
}

export default function Missions() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [mode, setMode] = useState<ModeType>("standard");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [fromBrowse, setFromBrowse] = useState(false);

  const missions = mode === "standard" ? STANDARD_MISSIONS : DUAL_TECH_MISSIONS;
  const currentMission = missions[currentIdx];

  const goToCard = (idx: number, fb: boolean) => {
    setCurrentIdx(idx);
    setFromBrowse(fb);
    setScreen("card");
  };

  const pickRandom = (m: ModeType) => {
    const pool = m === "standard" ? STANDARD_MISSIONS : DUAL_TECH_MISSIONS;
    const idx = Math.floor(Math.random() * pool.length);
    setMode(m);
    setCurrentIdx(idx);
    setFromBrowse(false);
    setScreen("card");
  };

  if (screen === "list") {
    const isStd = mode === "standard";
    return (
      <div style={{ padding: "16px 18px 32px", maxWidth: "480px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
          <button
            onClick={() => setScreen("landing")}
            style={{
              background: "hsl(var(--card))",
              border: "1.5px solid hsl(var(--border))",
              borderRadius: "10px",
              padding: "7px 12px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 700,
              color: "hsl(var(--muted-foreground))",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            ← Home
          </button>
          <div>
            <h2 style={{
              fontFamily: "var(--font-display)",
              fontSize: "18px",
              fontWeight: 900,
              margin: 0,
              letterSpacing: "-0.02em",
            }}>
              {isStd ? "All 26 Missions" : "10 Dual-Tech Missions"}
            </h2>
          </div>
        </div>

        {missions.map((m, i) => (
          <MissionListItem
            key={m.number}
            label={String(m.number)}
            title={m.title}
            onClick={() => { setMode(mode); goToCard(i, true); }}
            accentColor={isStd
              ? "linear-gradient(160deg, hsl(22 100% 62%), hsl(14 100% 54%))"
              : "linear-gradient(160deg, #6366f1, #8b5cf6)"}
          />
        ))}
      </div>
    );
  }

  if (screen === "number-picker") {
    const isStd = mode === "standard";
    const count = isStd ? 26 : 10;
    const cols = isStd ? 5 : 5;
    return (
      <div style={{ padding: "16px 18px 32px", maxWidth: "480px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
          <button
            onClick={() => setScreen("landing")}
            style={{
              background: "hsl(var(--card))",
              border: "1.5px solid hsl(var(--border))",
              borderRadius: "10px",
              padding: "7px 12px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 700,
              color: "hsl(var(--muted-foreground))",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            ← Back
          </button>
          <h2 style={{
            fontFamily: "var(--font-display)",
            fontSize: "18px",
            fontWeight: 900,
            margin: 0,
            letterSpacing: "-0.02em",
          }}>
            Pick a Number
          </h2>
        </div>
        <p style={{
          fontSize: "14px",
          color: "hsl(var(--muted-foreground))",
          margin: "0 0 20px",
        }}>
          Tap any number to jump straight to that {isStd ? "mission" : "dual-tech mission"}.
        </p>
        <div style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: "10px",
        }}>
          {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => { setMode(mode); goToCard(n - 1, false); }}
              style={{
                padding: "18px 8px",
                borderRadius: "14px",
                border: "1.5px solid hsl(var(--border))",
                background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
                color: "hsl(var(--foreground))",
                fontSize: "20px",
                fontWeight: 900,
                fontFamily: "var(--font-display)",
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                transition: "all 0.12s",
                letterSpacing: "-0.02em",
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (screen === "card") {
    if (mode === "standard") {
      const m = STANDARD_MISSIONS[currentIdx];
      return (
        <StandardMissionCard
          key={m.number}
          mission={m}
          total={STANDARD_MISSIONS.length}
          onPrev={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          onNext={() => setCurrentIdx((i) => Math.min(STANDARD_MISSIONS.length - 1, i + 1))}
          onBack={() => setScreen("list")}
          fromBrowse={fromBrowse}
        />
      );
    } else {
      const m = DUAL_TECH_MISSIONS[currentIdx];
      return (
        <DualTechCard
          key={m.number}
          mission={m}
          total={DUAL_TECH_MISSIONS.length}
          onPrev={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          onNext={() => setCurrentIdx((i) => Math.min(DUAL_TECH_MISSIONS.length - 1, i + 1))}
          onBack={() => setScreen("list")}
          fromBrowse={fromBrowse}
        />
      );
    }
  }

  return (
    <div style={{ padding: "24px 20px 48px", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{ marginBottom: "28px" }}>
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          background: "hsl(var(--primary) / 0.1)",
          border: "1px solid hsl(var(--primary) / 0.3)",
          borderRadius: "10px",
          padding: "4px 12px",
          marginBottom: "12px",
        }}>
          <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="6" stroke="hsl(var(--primary))" strokeWidth="1.5"/><circle cx="7" cy="7" r="3.5" stroke="hsl(var(--primary))" strokeWidth="1.5"/><circle cx="7" cy="7" r="1.5" fill="hsl(var(--primary))"/></svg>
          </span>
          <span style={{
            fontSize: "13px",
            fontWeight: 800,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "hsl(var(--primary))",
          }}>
            The Missions
          </span>
        </div>
        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "28px",
          fontWeight: 900,
          margin: "0 0 6px",
          letterSpacing: "-0.03em",
          lineHeight: 1.1,
          color: "hsl(var(--foreground))",
        }}>
          Starter activities<br />for bored teenagers
        </h1>
        <p style={{
          fontSize: "14px",
          color: "hsl(var(--muted-foreground))",
          margin: 0,
          lineHeight: 1.5,
        }}>
          26 low-energy missions — calm the room while keeping every brain active.
        </p>
      </div>

      <div style={{ marginBottom: "24px" }}>
        <SectionLabel>Standard Missions</SectionLabel>
        <div style={{
          background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
          border: "1.5px solid hsl(var(--border))",
          borderRadius: "18px",
          overflow: "hidden",
          marginBottom: "10px",
        }}>
          <div style={{ height: "2px", background: "linear-gradient(90deg, hsl(22 100% 62%), hsl(14 100% 54%))" }} />
          <div style={{ padding: "18px 18px 20px" }}>
            <p style={{
              fontSize: "13px",
              color: "hsl(var(--muted-foreground))",
              margin: "0 0 14px",
              lineHeight: 1.5,
            }}>
              26 missions — draw, write, think, invent. No noise required.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <button
                onClick={() => { setMode("standard"); setScreen("list"); }}
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  borderRadius: "12px",
                  border: "1.5px solid hsl(var(--border))",
                  background: "hsl(var(--background) / 0.5)",
                  color: "hsl(var(--foreground))",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  textAlign: "left",
                  WebkitTapHighlightColor: "transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                Browse All 26 Missions
              </button>
              <button
                onClick={() => pickRandom("standard")}
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  borderRadius: "12px",
                  border: "none",
                  background: "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  textAlign: "left",
                  WebkitTapHighlightColor: "transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                Random Surprise
              </button>
              <button
                onClick={() => { setMode("standard"); setScreen("number-picker"); }}
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  borderRadius: "12px",
                  border: "1.5px solid hsl(var(--border))",
                  background: "hsl(var(--background) / 0.5)",
                  color: "hsl(var(--foreground))",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  textAlign: "left",
                  WebkitTapHighlightColor: "transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                Pick a Number (1–26)
              </button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <SectionLabel>Dual-Tech Missions</SectionLabel>
        <div style={{
          background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
          border: "1.5px solid hsl(var(--border))",
          borderRadius: "18px",
          overflow: "hidden",
        }}>
          <div style={{ height: "2px", background: "linear-gradient(90deg, #6366f1, #8b5cf6)" }} />
          <div style={{ padding: "18px 18px 20px" }}>
            <p style={{
              fontSize: "13px",
              color: "hsl(var(--muted-foreground))",
              margin: "0 0 14px",
              lineHeight: 1.5,
            }}>
              10 missions with a no-tech base mode and an optional tech upgrade.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <button
                onClick={() => { setMode("dual-tech"); setScreen("list"); }}
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  borderRadius: "12px",
                  border: "1.5px solid hsl(var(--border))",
                  background: "hsl(var(--background) / 0.5)",
                  color: "hsl(var(--foreground))",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  textAlign: "left",
                  WebkitTapHighlightColor: "transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                Browse All 10 Missions
              </button>
              <button
                onClick={() => pickRandom("dual-tech")}
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  borderRadius: "12px",
                  border: "none",
                  background: "linear-gradient(160deg, #6366f1, #8b5cf6)",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  textAlign: "left",
                  WebkitTapHighlightColor: "transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                Random Surprise
              </button>
              <button
                onClick={() => { setMode("dual-tech"); setScreen("number-picker"); }}
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  borderRadius: "12px",
                  border: "1.5px solid hsl(var(--border))",
                  background: "hsl(var(--background) / 0.5)",
                  color: "hsl(var(--foreground))",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  textAlign: "left",
                  WebkitTapHighlightColor: "transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                Pick a Number (1–10)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
