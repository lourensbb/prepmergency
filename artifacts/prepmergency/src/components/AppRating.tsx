import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const RATED_KEY = "prepmergency_app_rated";
const DISMISSED_KEY = "prepmergency_rating_dismissed";

interface RatingSummary {
  averageRating: number | null;
  totalCount: number;
}

export default function AppRating() {
  const { user, isLoggedIn } = useAuth();
  const [summary, setSummary] = useState<RatingSummary | null>(null);
  const [hover, setHover] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(DISMISSED_KEY) === "1"; } catch { return false; }
  });
  const [hasRated] = useState(() => {
    try { return localStorage.getItem(RATED_KEY) === "1"; } catch { return false; }
  });

  useEffect(() => {
    fetch(`${API_BASE}/api/reviews/summary`)
      .then(r => r.ok ? r.json() : null)
      .then((d: RatingSummary | null) => { if (d) setSummary(d); })
      .catch(() => {});
  }, []);

  const usageCount = user ? (user.freeUsageCount ?? 0) : 0;
  const shouldPrompt = isLoggedIn && usageCount >= 3 && !hasRated && !dismissed && !submitted;

  const [rateError, setRateError] = useState<string | null>(null);

  const handleRate = async (stars: number) => {
    if (!isLoggedIn) return;
    setRateError(null);
    try {
      const token = localStorage.getItem("prepmergency_session");
      const res = await fetch(`${API_BASE}/api/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ rating: stars }),
      });
      if (!res.ok) {
        setRateError("Couldn't save your rating. Please try again.");
        return;
      }
      try { localStorage.setItem(RATED_KEY, "1"); } catch {}
      setSubmitted(true);
      setSummary(s => {
        if (!s) return { averageRating: stars, totalCount: 1 };
        const newCount = s.totalCount + 1;
        const newAvg = s.averageRating !== null
          ? ((s.averageRating * s.totalCount) + stars) / newCount
          : stars;
        return { averageRating: Math.round(newAvg * 10) / 10, totalCount: newCount };
      });
    } catch {
      setRateError("Couldn't save your rating. Please try again.");
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try { localStorage.setItem(DISMISSED_KEY, "1"); } catch {}
  };

  if (submitted) {
    return (
      <div style={{ textAlign: "center", padding: "6px 0" }}>
        <p style={{ fontSize: "12px", color: "#22c55e", fontWeight: 600, margin: 0 }}>
          ⭐ Thanks for rating PrepMergency!
        </p>
      </div>
    );
  }

  if (shouldPrompt) {
    return (
      <div style={{
        width: "100%", maxWidth: "360px",
        background: "hsl(var(--card))",
        border: "1px solid hsl(var(--border))",
        borderRadius: "14px",
        padding: "10px 14px",
        textAlign: "center",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "4px" }}>
          <p style={{ margin: 0, fontSize: "11px", fontWeight: 700, color: "hsl(var(--foreground))" }}>
            Enjoying PrepMergency?
          </p>
          <button
            onClick={handleDismiss}
            style={{ background: "none", border: "none", color: "hsl(var(--muted-foreground))", cursor: "pointer", fontSize: "13px", padding: "0 0 0 8px" }}
          >
            ✕
          </button>
        </div>
        <p style={{ margin: "0 0 8px", fontSize: "11px", color: "hsl(var(--muted-foreground))" }}>
          Tap a star to rate us — it helps other teachers find us.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: "6px" }}>
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              onPointerEnter={() => setHover(star)}
              onPointerLeave={() => setHover(0)}
              onClick={() => handleRate(star)}
              aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
              style={{
                background: "none", border: "none", cursor: "pointer",
                fontSize: "26px", lineHeight: 1, padding: "2px",
                color: star <= (hover || 0) ? "#f59e0b" : "hsl(var(--muted))",
                transition: "color 0.1s",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              ★
            </button>
          ))}
        </div>
        {rateError && (
          <p style={{ fontSize: "11px", color: "#ef4444", margin: "6px 0 0", fontWeight: 600 }}>
            {rateError}
          </p>
        )}
      </div>
    );
  }

  if (summary && summary.totalCount > 5 && summary.averageRating !== null) {
    return (
      <div style={{ textAlign: "center", padding: "4px 0" }}>
        <span style={{
          fontSize: "11px", color: "hsl(var(--muted-foreground))",
          display: "inline-flex", alignItems: "center", gap: "4px",
        }}>
          <span style={{ color: "#f59e0b" }}>★</span>
          {summary.averageRating.toFixed(1)} ({summary.totalCount} rating{summary.totalCount !== 1 ? "s" : ""})
        </span>
      </div>
    );
  }

  return null;
}
