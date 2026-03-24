import { useState, useEffect } from "react";
import type { LessonPlan } from "@workspace/api-client-react";
import { saveLesson, removeSavedLesson, isSavedLesson } from "@/lib/saved-lessons";

type LessonSource = "chaos" | "browse" | "saved";

export function categoryStyle(category?: string): { bg: string; text: string; emoji: string } {
  switch (category) {
    case "Debate":      return { bg: "rgba(59,130,246,0.18)", text: "#93C5FD", emoji: "🗣" };
    case "Storytelling": return { bg: "rgba(168,85,247,0.18)", text: "#D8B4FE", emoji: "📖" };
    case "Logic":       return { bg: "rgba(16,185,129,0.18)", text: "#6EE7B7", emoji: "🧩" };
    case "Life Skills": return { bg: "rgba(245,158,11,0.18)", text: "#FCD34D", emoji: "🎯" };
    case "Drawing":     return { bg: "rgba(236,72,153,0.18)", text: "#F9A8D4", emoji: "✏️" };
    case "Group Game":  return { bg: "rgba(249,115,22,0.18)", text: "#FDBA74", emoji: "🎮" };
    default:            return { bg: "rgba(139,155,180,0.18)", text: "#8B9BB4", emoji: "📋" };
  }
}

interface LessonCardProps {
  lesson: LessonPlan;
  source: LessonSource;
  onClose: () => void;
  onNext: () => void;
  nextLoading?: boolean;
}

function BookmarkFilledIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export default function LessonCard({ lesson, source, onClose, onNext, nextLoading }: LessonCardProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isSavedLesson(lesson));
  }, [lesson]);

  const toggleSave = () => {
    if (saved) {
      removeSavedLesson(lesson);
      setSaved(false);
    } else {
      saveLesson(lesson);
      setSaved(true);
    }
  };

  const totalMins = lesson.timingBreakdown.reduce((acc, seg) => {
    const m = parseInt(seg.duration);
    return acc + (isNaN(m) ? 0 : m);
  }, 0);

  const catStyle = categoryStyle(lesson.category);

  return (
    <div style={{
      height: "100dvh",
      overflowY: "auto",
      backgroundColor: "hsl(var(--background))",
      color: "hsl(var(--foreground))",
      display: "flex",
      flexDirection: "column",
    }}>
      <div style={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        backgroundColor: "hsl(var(--card))",
        borderBottom: "1px solid hsl(var(--border))",
        padding: "14px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        backdropFilter: "blur(12px)",
      }}>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            color: "hsl(var(--muted-foreground))",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: 600,
            padding: "6px 10px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          ← Back
        </button>

        <span style={{
          fontSize: "12px",
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: source === "chaos" ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
        }}>
          {source === "chaos" ? "⚡ Chaos Mode" : source === "saved" ? "📌 Saved" : "✨ AI Generated"}
        </span>

        <button
          onClick={toggleSave}
          style={{
            background: "none",
            border: "none",
            color: saved ? "#2ECC71" : "hsl(var(--muted-foreground))",
            cursor: "pointer",
            padding: "6px 10px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            gap: "4px",
            fontSize: "13px",
            fontWeight: 600,
            WebkitTapHighlightColor: "transparent",
            transition: "color 0.15s",
          }}
        >
          {saved ? <BookmarkFilledIcon /> : <BookmarkIcon />}
          {saved ? "Saved" : "Save"}
        </button>
      </div>

      <div style={{ flex: 1, padding: "20px 16px 120px", maxWidth: "600px", margin: "0 auto", width: "100%" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
          <span style={{
            fontSize: "12px",
            fontWeight: 700,
            padding: "4px 10px",
            borderRadius: "8px",
            backgroundColor: catStyle.bg,
            color: catStyle.text,
            letterSpacing: "0.04em",
          }}>
            {catStyle.emoji} {lesson.category ?? "Activity"}
          </span>
          {totalMins > 0 && (
            <span style={{
              fontSize: "12px",
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: "8px",
              backgroundColor: "hsl(var(--muted))",
              color: "hsl(var(--muted-foreground))",
            }}>
              🕐 {totalMins} min
            </span>
          )}
          {lesson.materialsNeeded && (
            <span style={{
              fontSize: "12px",
              fontWeight: 600,
              padding: "4px 10px",
              borderRadius: "8px",
              backgroundColor: "hsl(var(--muted))",
              color: "hsl(var(--muted-foreground))",
            }}>
              ✏️ {lesson.materialsNeeded}
            </span>
          )}
        </div>

        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(24px, 6vw, 32px)",
          fontWeight: 800,
          lineHeight: 1.15,
          margin: "0 0 24px",
          color: "hsl(var(--foreground))",
          letterSpacing: "-0.02em",
        }}>
          {lesson.title}
        </h1>

        <div style={{
          backgroundColor: "hsl(var(--primary) / 0.12)",
          border: "1px solid hsl(var(--primary) / 0.3)",
          borderRadius: "14px",
          padding: "20px",
          marginBottom: "16px",
        }}>
          <p style={{
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "hsl(var(--primary))",
            margin: "0 0 12px",
          }}>
            Say this walking in
          </p>
          <p style={{
            fontSize: "16px",
            lineHeight: 1.75,
            color: "hsl(var(--foreground))",
            margin: 0,
            fontStyle: "italic",
          }}>
            "{lesson.openingScript}"
          </p>
        </div>

        <div style={{
          backgroundColor: "rgba(245,158,11,0.12)",
          border: "1px solid rgba(245,158,11,0.25)",
          borderRadius: "12px",
          padding: "16px",
          marginBottom: "24px",
          display: "flex",
          gap: "10px",
        }}>
          <span style={{ fontSize: "18px", flexShrink: 0 }}>💡</span>
          <div>
            <p style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#FCD34D", margin: "0 0 6px" }}>
              Classroom tip
            </p>
            <p style={{ fontSize: "14px", lineHeight: 1.6, color: "hsl(var(--foreground))", margin: 0 }}>
              {lesson.authorityTip}
            </p>
          </div>
        </div>

        <div style={{ marginBottom: "24px" }}>
          <p style={{
            fontSize: "13px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "hsl(var(--muted-foreground))",
            margin: "0 0 16px",
          }}>
            Step-by-step
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {lesson.teacherInstructions.map((step, idx) => (
              <div key={idx} style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
                <span style={{
                  flexShrink: 0,
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  backgroundColor: "hsl(var(--primary) / 0.15)",
                  color: "hsl(var(--primary))",
                  fontSize: "13px",
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                  {idx + 1}
                </span>
                <p style={{
                  fontSize: "15px",
                  lineHeight: 1.65,
                  color: "hsl(var(--foreground))",
                  margin: 0,
                  paddingTop: "4px",
                }}>
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div style={{
          borderTop: "1px solid hsl(var(--border))",
          paddingTop: "20px",
          marginBottom: "20px",
        }}>
          <p style={{
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "hsl(var(--muted-foreground))",
            margin: "0 0 10px",
          }}>
            If they finish early
          </p>
          <p style={{ fontSize: "15px", lineHeight: 1.65, color: "hsl(var(--foreground))", margin: 0 }}>
            {lesson.extension}
          </p>
        </div>

        {lesson.timingBreakdown && lesson.timingBreakdown.length > 0 && (
          <div style={{
            borderTop: "1px solid hsl(var(--border))",
            paddingTop: "20px",
            marginBottom: "20px",
          }}>
            <p style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "hsl(var(--muted-foreground))",
              margin: "0 0 12px",
            }}>
              Timing
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {lesson.timingBreakdown.map((seg, idx) => (
                <div key={idx} style={{ display: "flex", gap: "12px", alignItems: "baseline" }}>
                  <span style={{
                    flexShrink: 0,
                    width: "44px",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "hsl(var(--primary))",
                  }}>
                    {seg.duration}
                  </span>
                  <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 600, flexShrink: 0 }}>
                    {seg.phase}
                  </span>
                  <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
                    — {seg.activity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {lesson.learnerOutput && (
          <div style={{
            borderTop: "1px solid hsl(var(--border))",
            paddingTop: "20px",
          }}>
            <p style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "hsl(var(--muted-foreground))",
              margin: "0 0 8px",
            }}>
              What learners produce
            </p>
            <p style={{ fontSize: "14px", lineHeight: 1.6, color: "hsl(var(--muted-foreground))", margin: 0 }}>
              {lesson.learnerOutput}
            </p>
          </div>
        )}
      </div>

      <div style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        padding: "12px 16px 24px",
        backgroundColor: "hsl(var(--card))",
        borderTop: "1px solid hsl(var(--border))",
        display: "flex",
        gap: "10px",
        backdropFilter: "blur(12px)",
      }}>
        <button
          onClick={toggleSave}
          style={{
            flex: saved ? 0 : 1,
            padding: "15px 20px",
            borderRadius: "12px",
            border: `1px solid ${saved ? "#2ECC71" : "hsl(var(--border))"}`,
            backgroundColor: saved ? "rgba(46,204,113,0.12)" : "hsl(var(--card))",
            color: saved ? "#2ECC71" : "hsl(var(--foreground))",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            transition: "all 0.15s",
            WebkitTapHighlightColor: "transparent",
            whiteSpace: "nowrap",
          }}
        >
          {saved ? <BookmarkFilledIcon /> : <BookmarkIcon />}
          {saved ? "Saved!" : "Save"}
        </button>

        {source !== "saved" && (
          <button
            onClick={onNext}
            disabled={nextLoading}
            style={{
              flex: 1,
              padding: "15px 20px",
              borderRadius: "12px",
              border: "none",
              backgroundColor: "hsl(var(--primary))",
              color: "#fff",
              fontSize: "14px",
              fontWeight: 700,
              cursor: nextLoading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              opacity: nextLoading ? 0.7 : 1,
              transition: "opacity 0.15s",
              WebkitTapHighlightColor: "transparent",
              whiteSpace: "nowrap",
            }}
          >
            {nextLoading ? (
              <>⏳ Loading…</>
            ) : (
              <>🔀 Give me another</>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
