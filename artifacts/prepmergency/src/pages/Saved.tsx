import { useState, useEffect } from "react";
import type { LessonPlan } from "@workspace/api-client-react";
import { getSavedLessons, clearSavedLessons, removeSavedLesson } from "@/lib/saved-lessons";
import { categoryStyle } from "@/components/LessonCard";

interface SavedProps {
  onLessonSelect: (lesson: LessonPlan) => void;
}

function timeFromLesson(lesson: LessonPlan): string {
  const mins = lesson.timingBreakdown.reduce((acc, seg) => {
    const m = parseInt(seg.duration);
    return acc + (isNaN(m) ? 0 : m);
  }, 0);
  return mins > 0 ? `${mins} min` : "";
}

export default function Saved({ onLessonSelect }: SavedProps) {
  const [lessons, setLessons] = useState<LessonPlan[]>([]);

  useEffect(() => {
    setLessons(getSavedLessons());
  }, []);

  const handleClear = () => {
    clearSavedLessons();
    setLessons([]);
  };

  const handleRemove = (lesson: LessonPlan, e: React.MouseEvent) => {
    e.stopPropagation();
    removeSavedLesson(lesson);
    setLessons(getSavedLessons());
  };

  return (
    <div style={{ padding: "28px 20px 32px", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
        <h2 style={{
          fontFamily: "var(--font-display)",
          fontSize: "22px",
          fontWeight: 700,
          margin: 0,
          color: "hsl(var(--foreground))",
        }}>
          Saved Lessons
        </h2>
        {lessons.length > 0 && (
          <button
            onClick={handleClear}
            aria-label="Clear all saved lessons"
            style={{
              background: "none",
              border: "none",
              color: "hsl(var(--muted-foreground))",
              fontSize: "13px",
              cursor: "pointer",
              padding: "10px 12px",
              minHeight: "44px",
              minWidth: "44px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
            }}
          >
            Clear all
          </button>
        )}
      </div>
      <p style={{
        color: "hsl(var(--muted-foreground))",
        fontSize: "14px",
        margin: "0 0 24px",
      }}>
        {lessons.length === 0 ? "No saved lessons yet." : `${lessons.length} lesson${lessons.length !== 1 ? "s" : ""} saved`}
      </p>

      {lessons.length === 0 ? (
        <div style={{
          padding: "48px 24px",
          borderRadius: "16px",
          border: "1px dashed hsl(var(--border))",
          textAlign: "center",
        }}>
          <div style={{ fontSize: "40px", marginBottom: "16px" }}>📌</div>
          <p style={{
            color: "hsl(var(--muted-foreground))",
            fontSize: "15px",
            lineHeight: 1.6,
            margin: 0,
          }}>
            Lessons you save will appear here.<br />Tap the bookmark icon on any lesson card.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {lessons.map((lesson, idx) => {
            const style = categoryStyle(lesson.category);
            const time = timeFromLesson(lesson);
            return (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                onClick={() => onLessonSelect(lesson)}
                onKeyDown={(e) => e.key === "Enter" && onLessonSelect(lesson)}
                style={{
                  width: "100%",
                  padding: "16px",
                  borderRadius: "14px",
                  border: "1px solid hsl(var(--border))",
                  backgroundColor: "hsl(var(--card))",
                  cursor: "pointer",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  WebkitTapHighlightColor: "transparent",
                  transition: "opacity 0.15s",
                  boxSizing: "border-box",
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontSize: "15px",
                    margin: "0 0 8px",
                    color: "hsl(var(--foreground))",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}>
                    {lesson.title}
                  </p>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    <span style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      padding: "3px 8px",
                      borderRadius: "6px",
                      backgroundColor: style.bg,
                      color: style.text,
                    }}>
                      {lesson.category}
                    </span>
                    {time && (
                      <span style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        padding: "3px 8px",
                        borderRadius: "6px",
                        backgroundColor: "hsl(var(--muted))",
                        color: "hsl(var(--muted-foreground))",
                      }}>
                        {time}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={(e) => handleRemove(lesson, e)}
                  aria-label={`Remove ${lesson.title} from saved lessons`}
                  style={{
                    flexShrink: 0,
                    background: "none",
                    border: "none",
                    color: "hsl(var(--muted-foreground))",
                    cursor: "pointer",
                    padding: "10px",
                    minWidth: "44px",
                    minHeight: "44px",
                    borderRadius: "8px",
                    fontSize: "16px",
                    lineHeight: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
