import { useState } from "react";
import type { LessonPlan } from "@workspace/api-client-react";
import { lessonSlug } from "@/lib/lesson-id";
import { getSession } from "@/lib/auth";

const STAR_LABELS: Record<number, string> = {
  1: "Waste of time",
  2: "Not completely useless",
  3: "This one worked",
  4: "Surprisingly successful",
  5: "Secret Weapon",
};

interface LogLessonSheetProps {
  lesson: LessonPlan;
  onClose: () => void;
  onSuccess: () => void;
}

function getApiBase(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

export default function LogLessonSheet({ lesson, onClose, onSuccess }: LogLessonSheetProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [usedAt, setUsedAt] = useState(today);
  const [starRating, setStarRating] = useState<number | null>(null);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState("");
  const [recommended, setRecommended] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeStar = hoveredStar ?? starRating;

  const handleSubmit = async () => {
    if (!starRating) {
      setError("Please select a star rating.");
      return;
    }
    const session = getSession();
    if (!session) {
      setError("You must be logged in to log a lesson.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${getApiBase()}/api/lesson-logs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          lessonId: lessonSlug(lesson),
          lessonTitle: lesson.title,
          usedAt: new Date(usedAt).toISOString(),
          starRating,
          reviewText: reviewText.trim() || undefined,
          recommended,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to log lesson");
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Log this lesson"
    >
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          backdropFilter: "blur(4px)",
        }}
      />

      <div
        style={{
          position: "relative",
          backgroundColor: "hsl(var(--card))",
          borderRadius: "20px 20px 0 0",
          padding: "8px 20px 36px",
          maxWidth: "560px",
          width: "100%",
          margin: "0 auto",
          maxHeight: "90dvh",
          overflowY: "auto",
        }}
      >
        <div style={{
          width: "36px",
          height: "4px",
          backgroundColor: "hsl(var(--border))",
          borderRadius: "2px",
          margin: "8px auto 20px",
        }} />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <h2 style={{
            fontFamily: "var(--font-display)",
            fontSize: "18px",
            fontWeight: 700,
            margin: 0,
            color: "hsl(var(--foreground))",
          }}>
            Log this lesson
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              background: "none",
              border: "none",
              color: "hsl(var(--muted-foreground))",
              cursor: "pointer",
              fontSize: "18px",
              padding: "8px",
              minWidth: "44px",
              minHeight: "44px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✕
          </button>
        </div>

        <p style={{
          fontSize: "14px",
          fontWeight: 600,
          color: "hsl(var(--foreground))",
          margin: "0 0 16px",
          lineHeight: 1.4,
        }}>
          {lesson.title}
        </p>

        <div style={{ marginBottom: "20px" }}>
          <label style={{
            display: "block",
            fontSize: "13px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "hsl(var(--muted-foreground))",
            marginBottom: "8px",
          }}>
            Date used
          </label>
          <input
            type="date"
            value={usedAt}
            max={today}
            onChange={(e) => setUsedAt(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: "10px",
              border: "1px solid hsl(var(--border))",
              backgroundColor: "hsl(var(--background))",
              color: "hsl(var(--foreground))",
              fontSize: "15px",
              boxSizing: "border-box",
            }}
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{
            display: "block",
            fontSize: "13px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "hsl(var(--muted-foreground))",
            marginBottom: "12px",
          }}>
            How did it go?
          </label>
          <div style={{ display: "flex", gap: "6px", justifyContent: "center", marginBottom: "10px" }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setStarRating(star)}
                onMouseEnter={() => setHoveredStar(star)}
                onMouseLeave={() => setHoveredStar(null)}
                aria-label={`Rate ${star} star${star !== 1 ? "s" : ""}: ${STAR_LABELS[star]}`}
                aria-pressed={starRating === star}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                  fontSize: "32px",
                  lineHeight: 1,
                  WebkitTapHighlightColor: "transparent",
                  transition: "transform 0.1s",
                  transform: activeStar !== null && star <= activeStar ? "scale(1.15)" : "scale(1)",
                  filter: activeStar !== null && star <= activeStar
                    ? "none"
                    : "grayscale(1) opacity(0.35)",
                }}
              >
                {star === 5 ? "🏆" : "⭐"}
              </button>
            ))}
          </div>
          {activeStar !== null && (
            <p style={{
              textAlign: "center",
              fontSize: "13px",
              fontWeight: 600,
              color: activeStar === 5 ? "#F59E0B" : "hsl(var(--foreground))",
              margin: 0,
              minHeight: "20px",
            }}>
              {activeStar === 5 ? "🏆 " : ""}{STAR_LABELS[activeStar]}
            </p>
          )}
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{
            display: "block",
            fontSize: "13px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "hsl(var(--muted-foreground))",
            marginBottom: "8px",
          }}>
            Review <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span>
          </label>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value.slice(0, 280))}
            placeholder="What worked? What would you change?"
            rows={3}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: "10px",
              border: "1px solid hsl(var(--border))",
              backgroundColor: "hsl(var(--background))",
              color: "hsl(var(--foreground))",
              fontSize: "14px",
              lineHeight: 1.6,
              resize: "vertical",
              boxSizing: "border-box",
              fontFamily: "inherit",
            }}
          />
          <p style={{
            fontSize: "13px",
            color: "hsl(var(--muted-foreground))",
            textAlign: "right",
            margin: "4px 0 0",
          }}>
            {reviewText.length}/280
          </p>
        </div>

        <div style={{ marginBottom: "24px" }}>
          <label style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            cursor: "pointer",
            padding: "14px 16px",
            borderRadius: "12px",
            border: `1px solid ${recommended ? "rgba(245,158,11,0.4)" : "hsl(var(--border))"}`,
            backgroundColor: recommended ? "rgba(245,158,11,0.08)" : "transparent",
            transition: "all 0.15s",
          }}>
            <input
              type="checkbox"
              checked={recommended}
              onChange={(e) => setRecommended(e.target.checked)}
              style={{ width: "18px", height: "18px", accentColor: "#F59E0B", flexShrink: 0, cursor: "pointer" }}
            />
            <div>
              <p style={{ fontSize: "14px", fontWeight: 600, margin: "0 0 2px", color: "hsl(var(--foreground))" }}>
                Recommend to colleagues
              </p>
              <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: 0 }}>
                Promote this lesson in the library
              </p>
            </div>
          </label>
        </div>

        {error && (
          <p style={{
            fontSize: "13px",
            color: "#F87171",
            margin: "0 0 12px",
            textAlign: "center",
          }}>
            {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting || !starRating}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "14px",
            border: "none",
            backgroundColor: starRating === 5 ? "#F59E0B" : "hsl(var(--primary))",
            color: "#fff",
            fontSize: "15px",
            fontWeight: 700,
            cursor: submitting || !starRating ? "not-allowed" : "pointer",
            opacity: submitting || !starRating ? 0.6 : 1,
            transition: "all 0.15s",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          {submitting ? "Saving…" : starRating === 5 ? "🏆 Mark as Secret Weapon" : "Save log"}
        </button>
      </div>
    </div>
  );
}
