import { useState, useEffect } from "react";
import type { LessonPlan } from "@workspace/api-client-react";
import { getSavedLessons, clearSavedLessons, removeSavedLesson } from "@/lib/saved-lessons";
import { categoryStyle } from "@/components/LessonCard";
import { fetchMyLogs, STAR_LABELS, type LessonLogEntry } from "@/lib/lesson-logs";
import { useAuth } from "@/contexts/AuthContext";

interface SavedProps {
  onLessonSelect: (lesson: LessonPlan) => void;
}

type ActiveTab = "saved" | "history";

function timeFromLesson(lesson: LessonPlan): string {
  const mins = lesson.timingBreakdown.reduce((acc, seg) => {
    const m = parseInt(seg.duration);
    return acc + (isNaN(m) ? 0 : m);
  }, 0);
  return mins > 0 ? `${mins} min` : "";
}

function StarBadge({ rating }: { rating: number }) {
  const isSecretWeapon = rating === 5;
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "3px",
      fontSize: "13px",
      fontWeight: 700,
      padding: "3px 8px",
      borderRadius: "6px",
      backgroundColor: isSecretWeapon ? "rgba(245,158,11,0.15)" : "hsl(var(--muted))",
      color: isSecretWeapon ? "#F59E0B" : "hsl(var(--muted-foreground))",
      border: isSecretWeapon ? "1px solid rgba(245,158,11,0.3)" : "none",
      flexShrink: 0,
    }}>
      {rating}/5
    </span>
  );
}

function formatDate(isoString: string): string {
  try {
    return new Date(isoString).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return isoString;
  }
}

export default function Saved({ onLessonSelect }: SavedProps) {
  const { isLoggedIn } = useAuth();
  const [lessons, setLessons] = useState<LessonPlan[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>("saved");
  const [logs, setLogs] = useState<LessonLogEntry[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);

  useEffect(() => {
    setLessons(getSavedLessons());
  }, []);

  useEffect(() => {
    if (activeTab === "history" && isLoggedIn) {
      setLogsLoading(true);
      setLogsError(null);
      fetchMyLogs()
        .then(setLogs)
        .catch((err) => setLogsError(err instanceof Error ? err.message : "Failed to load history"))
        .finally(() => setLogsLoading(false));
    }
  }, [activeTab, isLoggedIn]);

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
      <h2 style={{
        fontFamily: "var(--font-display)",
        fontSize: "22px",
        fontWeight: 700,
        margin: "0 0 20px",
        color: "hsl(var(--foreground))",
      }}>
        My Lessons
      </h2>

      <div style={{
        display: "flex",
        gap: "6px",
        marginBottom: "24px",
        backgroundColor: "hsl(var(--muted))",
        padding: "4px",
        borderRadius: "12px",
      }}>
        {(["saved", ...(isLoggedIn ? ["history" as ActiveTab] : [])] as ActiveTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            aria-pressed={activeTab === tab}
            style={{
              flex: 1,
              padding: "8px 12px",
              borderRadius: "9px",
              border: "none",
              backgroundColor: activeTab === tab ? "hsl(var(--card))" : "transparent",
              color: activeTab === tab ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))",
              fontSize: "13px",
              fontWeight: activeTab === tab ? 700 : 500,
              cursor: "pointer",
              transition: "all 0.15s",
              WebkitTapHighlightColor: "transparent",
              minHeight: "36px",
            }}
          >
            {tab === "saved" ? "Saved" : "History"}
          </button>
        ))}
      </div>

      {activeTab === "saved" && (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
            <p style={{
              color: "hsl(var(--muted-foreground))",
              fontSize: "14px",
              margin: 0,
            }}>
              {lessons.length === 0 ? "No saved lessons yet." : `${lessons.length} lesson${lessons.length !== 1 ? "s" : ""} saved`}
            </p>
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
                  minHeight: "48px",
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

          {lessons.length === 0 ? (
            <div style={{
              padding: "48px 24px",
              borderRadius: "16px",
              border: "1px dashed hsl(var(--border))",
              textAlign: "center",
            }}>
              <div style={{ fontSize: "40px", marginBottom: "16px", color: "hsl(var(--muted-foreground))", opacity: 0.3 }}>
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                  <rect x="5" y="18" width="30" height="20" rx="4" stroke="currentColor" strokeWidth="2" />
                  <path d="M12 18 L12 10 Q20 4 28 10 L28 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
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
                          fontSize: "13px",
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
                            fontSize: "13px",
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
                        minHeight: "48px",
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
        </>
      )}

      {activeTab === "history" && isLoggedIn && (
        <>
          {logsLoading && (
            <div style={{ textAlign: "center", padding: "40px 0", color: "hsl(var(--muted-foreground))", fontSize: "14px" }}>
              Loading history…
            </div>
          )}
          {logsError && (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#F87171", fontSize: "14px" }}>
              {logsError}
            </div>
          )}
          {!logsLoading && !logsError && logs.length === 0 && (
            <div style={{
              padding: "48px 24px",
              borderRadius: "16px",
              border: "1px dashed hsl(var(--border))",
              textAlign: "center",
            }}>
              <div style={{ marginBottom: "16px" }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.4"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>
              </div>
              <p style={{
                color: "hsl(var(--muted-foreground))",
                fontSize: "15px",
                lineHeight: 1.6,
                margin: 0,
              }}>
                No lesson logs yet.<br />Tap "Log lesson" on any lesson card to record how it went.
              </p>
            </div>
          )}
          {!logsLoading && !logsError && logs.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {logs.map((log) => {
                const isSecretWeapon = log.starRating === 5;
                return (
                  <div
                    key={log.id}
                    style={{
                      padding: "16px",
                      borderRadius: "14px",
                      border: isSecretWeapon
                        ? "1px solid rgba(245,158,11,0.35)"
                        : "1px solid hsl(var(--border))",
                      backgroundColor: isSecretWeapon
                        ? "rgba(245,158,11,0.06)"
                        : "hsl(var(--card))",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px", marginBottom: "8px" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{
                          fontFamily: "var(--font-display)",
                          fontWeight: 700,
                          fontSize: "15px",
                          margin: "0 0 4px",
                          color: "hsl(var(--foreground))",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}>
                          {log.lessonTitle}
                        </p>
                        <p style={{
                          fontSize: "13px",
                          color: "hsl(var(--muted-foreground))",
                          margin: 0,
                        }}>
                          {formatDate(log.usedAt)}
                        </p>
                      </div>
                      <StarBadge rating={log.starRating} />
                    </div>

                    <p style={{
                      fontSize: "13px",
                      fontWeight: 600,
                      color: isSecretWeapon ? "#F59E0B" : "hsl(var(--muted-foreground))",
                      margin: "0 0 6px",
                    }}>
                      {STAR_LABELS[log.starRating]}
                    </p>

                    {log.reviewText && (
                      <p style={{
                        fontSize: "13px",
                        color: "hsl(var(--muted-foreground))",
                        lineHeight: 1.55,
                        margin: "0 0 6px",
                        fontStyle: "italic",
                      }}>
                        "{log.reviewText}"
                      </p>
                    )}

                    {log.recommended && (
                      <span style={{
                        fontSize: "13px",
                        fontWeight: 600,
                        padding: "2px 8px",
                        borderRadius: "6px",
                        backgroundColor: "rgba(245,158,11,0.12)",
                        color: "#F59E0B",
                        border: "1px solid rgba(245,158,11,0.25)",
                      }}>
                        Recommended to colleagues
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
