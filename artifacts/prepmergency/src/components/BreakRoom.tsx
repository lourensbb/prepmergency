import { useState } from "react";
import { saveLesson, isSavedLesson } from "@/lib/saved-lessons";
import type { LessonPlan } from "@workspace/api-client-react";
import { categoryStyle } from "./LessonCard";
import { useAuth } from "@/contexts/AuthContext";
import MascotSlot from "./MascotSlot";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const WAITLIST_LS_KEY = "prepmergency_waitlist_email";
const SKOOL_URL = "https://www.skool.com/prepmergency-1067";

interface BreakRoomProps {
  lesson: LessonPlan;
  onTryAnother: () => void;
  onHome: () => void;
  onUpgrade: () => void;
  onSignIn: () => void;
}

export default function BreakRoom({ lesson, onTryAnother, onHome, onUpgrade, onSignIn }: BreakRoomProps) {
  const { user, isLoggedIn } = useAuth();
  const [saved, setSaved] = useState(() => isSavedLesson(lesson));
  const [printMsg, setPrintMsg] = useState(false);
  const [shareState, setShareState] = useState<"idle" | "copied">("idle");
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5 | null>(null);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const savedEmail = (() => { try { return localStorage.getItem(WAITLIST_LS_KEY); } catch { return null; } })();
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistState, setWaitlistState] = useState<"idle" | "loading" | "done" | "error">(savedEmail ? "done" : "idle");
  const catStyle = categoryStyle(lesson.category);

  const handleSave = () => {
    saveLesson(lesson);
    setSaved(true);
  };

  const handlePrint = () => {
    const lessonId = lesson.lessonId;
    if (lessonId) {
      const url = `${window.location.origin}${API_BASE}?share=${lessonId}&autoprint=1`;
      window.open(url, "_blank");
    } else {
      window.print();
    }
    setPrintMsg(true);
    setTimeout(() => setPrintMsg(false), 4000);
  };

  const handleShare = async () => {
    const lessonId = lesson.lessonId;
    const base = API_BASE;
    const url = lessonId
      ? `${window.location.origin}${base}?share=${lessonId}`
      : window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ title: lesson.title, text: lesson.learningOutcome, url });
      } else {
        await navigator.clipboard.writeText(url);
      }
      setShareState("copied");
      setTimeout(() => setShareState("idle"), 3000);
    } catch { /* dismissed */ }
  };

  const handleRating = async (stars: 1 | 2 | 3 | 4 | 5) => {
    if (ratingSubmitted) return;
    setRating(stars);
    setRatingSubmitted(true);
    try {
      await fetch(`${API_BASE}/api/log-lesson`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonTitle: lesson.title,
          category: lesson.category,
          rating: stars,
          source: "break-room",
        }),
      });
    } catch { /* silent */ }
  };

  const handleWaitlist = async () => {
    if (!waitlistEmail.trim()) return;
    setWaitlistState("loading");
    try {
      const res = await fetch(`${API_BASE}/api/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: waitlistEmail.trim(), source: "break-room" }),
      });
      if (res.ok) {
        try { localStorage.setItem(WAITLIST_LS_KEY, waitlistEmail.trim()); } catch {}
        setWaitlistState("done");
      } else {
        setWaitlistState("error");
      }
    } catch {
      setWaitlistState("error");
    }
  };

  return (
    <div style={{
      height: "100dvh",
      overflowY: "auto",
      background: "linear-gradient(180deg, hsl(30 25% 7%) 0%, hsl(30 20% 5%) 100%)",
      color: "hsl(30 10% 92%)",
      display: "flex",
      flexDirection: "column",
    }}>
      <style>{`
        @keyframes brSteam {
          0%, 100% { opacity: 0.35; transform: translateY(0) scaleX(1); }
          50% { opacity: 0.7; transform: translateY(-6px) scaleX(0.8); }
        }
        @keyframes brFadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .br-section { animation: brFadeUp 0.45s ease both; }
      `}</style>

      <div style={{ flex: 1, padding: "0 16px 120px", maxWidth: "480px", margin: "0 auto", width: "100%" }}>

        {/* ══ HEADER ══ */}
        <div className="br-section" style={{ animationDelay: "0ms", textAlign: "center", padding: "36px 0 24px" }}>
          {/* Mascot slot — owner drops in character here */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "8px" }}>
            <MascotSlot mood="happy" size={100} />
          </div>
          <div style={{ position: "relative", display: "inline-block", marginBottom: "16px" }}>
            {/* SVG coffee cup replacing emoji */}
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-label="Coffee cup" style={{ display: "block" }}>
              <rect x="6" y="20" width="26" height="18" rx="4" fill="#f59e0b" opacity="0.2" stroke="#f59e0b" strokeWidth="2" />
              <path d="M32 24 Q40 24 40 30 Q40 36 32 36" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" fill="none" />
              <rect x="10" y="16" width="18" height="6" rx="2" fill="#f59e0b" opacity="0.3" />
            </svg>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                position: "absolute",
                bottom: "calc(100% - 8px)",
                left: `calc(50% + ${(i - 1) * 10}px)`,
                width: "4px",
                height: "14px",
                borderRadius: "2px",
                background: "rgba(245,158,11,0.5)",
                animation: `brSteam ${1.4 + i * 0.3}s ease-in-out ${i * 0.25}s infinite`,
              }} />
            ))}
          </div>
          <p style={{
            fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em",
            textTransform: "uppercase", color: "#f59e0b",
            margin: "0 0 6px", opacity: 0.8,
          }}>
            The Break Room
          </p>
          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(22px, 6vw, 28px)",
            fontWeight: 900, lineHeight: 1.2,
            letterSpacing: "-0.02em",
            margin: "0 0 8px",
            color: "hsl(30 10% 96%)",
          }}>
            Take a breath.
          </h1>
          <p style={{ fontSize: "15px", color: "rgba(245,158,11,0.85)", fontWeight: 500, margin: 0, lineHeight: 1.5 }}>
            Your class is sorted. You did well.
          </p>
        </div>

        {/* ══ LESSON RECAP ══ */}
        <div className="br-section" style={{ animationDelay: "80ms", marginBottom: "16px" }}>
          <div style={{
            background: "hsl(30 20% 11%)",
            border: "1px solid rgba(245,158,11,0.2)",
            borderRadius: "16px",
            padding: "14px 16px",
            display: "flex", alignItems: "center", gap: "12px",
          }}>
            <span style={{
              fontSize: "20px", fontWeight: 700,
              padding: "8px 10px",
              borderRadius: "12px",
              background: catStyle.bg,
              color: catStyle.text,
              flexShrink: 0,
            }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <circle cx="7" cy="7" r="6" fill={catStyle.text} opacity="0.6"/>
              </svg>
            </span>
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: "0 0 3px", fontSize: "13px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#f59e0b", opacity: 0.7 }}>
                Lesson completed
              </p>
              <p style={{ margin: 0, fontSize: "15px", fontWeight: 800, color: "hsl(30 10% 96%)", lineHeight: 1.25, fontFamily: "var(--font-display)" }}>
                {lesson.title}
              </p>
            </div>
          </div>
        </div>

        {/* ══ RATE IT ══ */}
        <div className="br-section" style={{ animationDelay: "140ms", marginBottom: "16px" }}>
          <div style={{
            background: "hsl(30 20% 11%)",
            border: "1px solid rgba(245,158,11,0.15)",
            borderRadius: "16px",
            padding: "16px",
            textAlign: "center",
          }}>
            <p style={{ margin: "0 0 10px", fontSize: "13px", fontWeight: 700, color: "hsl(30 10% 80%)" }}>
              How did this lesson land?
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "6px" }}>
              {([1, 2, 3, 4, 5] as const).map(star => (
                <button
                  key={star}
                  onClick={() => handleRating(star)}
                  disabled={ratingSubmitted}
                  style={{
                    width: "44px", height: "44px",
                    borderRadius: "12px",
                    border: `1px solid ${rating && rating >= star ? "rgba(245,158,11,0.5)" : "rgba(245,158,11,0.15)"}`,
                    background: rating && rating >= star ? "rgba(245,158,11,0.2)" : "transparent",
                    fontSize: "22px", cursor: ratingSubmitted ? "default" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.15s",
                    WebkitTapHighlightColor: "transparent",
                    filter: ratingSubmitted && rating && rating < star ? "grayscale(1) opacity(0.3)" : "none",
                  }}
                  aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                >
                  ⭐
                </button>
              ))}
            </div>
            {ratingSubmitted && (
              <p style={{ margin: "10px 0 0", fontSize: "13px", color: "#f59e0b", fontWeight: 600 }}>
                {rating! >= 4 ? "Brilliant! Thank you." : rating === 3 ? "Fair enough — noted ✓" : "Thanks, we'll improve it ✓"}
              </p>
            )}
          </div>
        </div>

        {/* ══ ACTION GRID ══ */}
        <div className="br-section" style={{ animationDelay: "200ms", marginBottom: "16px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            {[
              {
                icon: saved ? "✅" : "💾",
                label: saved ? "Saved!" : "Save lesson",
                sublabel: saved ? "In your library" : "Keep it for later",
                onClick: handleSave,
                done: saved,
              },
              {
                icon: printMsg ? "✅" : "🖨️",
                label: printMsg ? "Printing…" : "Print",
                sublabel: "Save as PDF",
                onClick: handlePrint,
                done: printMsg,
              },
              {
                icon: shareState === "copied" ? "✅" : "📲",
                label: shareState === "copied" ? "Shared!" : "Share",
                sublabel: "WhatsApp / link",
                onClick: handleShare,
                done: shareState === "copied",
              },
              {
                icon: "👥",
                label: "Community",
                sublabel: "Join other teachers",
                onClick: () => window.open(SKOOL_URL, "_blank", "noopener"),
                done: false,
              },
            ].map((item, i) => (
              <button
                key={i}
                onClick={item.onClick}
                style={{
                  display: "flex", flexDirection: "column", alignItems: "flex-start",
                  padding: "14px 14px",
                  borderRadius: "16px",
                  border: `1px solid ${item.done ? "rgba(245,158,11,0.4)" : "rgba(245,158,11,0.12)"}`,
                  background: item.done ? "rgba(245,158,11,0.1)" : "hsl(30 20% 11%)",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.15s",
                  WebkitTapHighlightColor: "transparent",
                  gap: "4px",
                }}
                onPointerDown={e => { e.currentTarget.style.transform = "scale(0.97)"; }}
                onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
                onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
              >
                <span style={{ fontSize: "22px", marginBottom: "4px" }}>{item.icon}</span>
                <span style={{ fontSize: "13px", fontWeight: 700, color: item.done ? "#f59e0b" : "hsl(30 10% 92%)", lineHeight: 1.2 }}>{item.label}</span>
                <span style={{ fontSize: "13px", color: "rgba(245,158,11,0.5)", fontWeight: 500 }}>{item.sublabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ══ GET PROMOTED CARD ══ */}
        {!user?.isPro && (
          <div className="br-section" style={{ animationDelay: "260ms", marginBottom: "16px" }}>
            <button
              onClick={onUpgrade}
              style={{
                width: "100%",
                padding: "18px 20px",
                borderRadius: "18px",
                border: "1.5px solid rgba(245,158,11,0.45)",
                background: "linear-gradient(145deg, rgba(245,158,11,0.15) 0%, rgba(245,158,11,0.05) 100%)",
                cursor: "pointer",
                textAlign: "left",
                WebkitTapHighlightColor: "transparent",
                display: "flex", alignItems: "center", gap: "14px",
                transition: "all 0.15s",
                position: "relative",
                overflow: "hidden",
              }}
              onPointerDown={e => { e.currentTarget.style.transform = "scale(0.99)"; e.currentTarget.style.borderColor = "rgba(245,158,11,0.7)"; }}
              onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "rgba(245,158,11,0.45)"; }}
              onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "rgba(245,158,11,0.45)"; }}
            >
              <div style={{
                position: "absolute", top: 0, left: 0, right: 0, height: "2px",
                background: "linear-gradient(90deg, #f59e0b, #fbbf24, #f59e0b)",
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: "0 0 2px", fontSize: "15px", fontWeight: 900, color: "#f59e0b", fontFamily: "var(--font-display)", letterSpacing: "-0.01em" }}>
                  Get Promoted
                </p>
                <p style={{ margin: "0 0 6px", fontSize: "13px", color: "hsl(30 10% 70%)" }}>
                  Unlimited lessons, saved history, lesson library, no limits.
                </p>
                <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#fbbf24" }}>
                  From R599/year or R999 lifetime →
                </p>
              </div>
            </button>
          </div>
        )}

        {/* ══ SIGN UP / WAITLIST (non-logged-in) ══ */}
        {!isLoggedIn && (
          <div className="br-section" style={{ animationDelay: "310ms", marginBottom: "16px" }}>
            <div style={{
              background: "hsl(30 20% 11%)",
              border: "1px solid rgba(245,158,11,0.15)",
              borderRadius: "16px",
              padding: "16px",
            }}>
              {waitlistState === "done" ? (
                <div style={{ textAlign: "center", padding: "8px 0" }}>
                  <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#f59e0b" }}>You're in!</p>
                  <p style={{ margin: "4px 0 0", fontSize: "13px", color: "hsl(30 10% 60%)" }}>We'll send lesson updates your way.</p>
                </div>
              ) : (
                <>
                  <p style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 800, color: "hsl(30 10% 92%)" }}>
                    Want more lessons like this?
                  </p>
                  <p style={{ margin: "0 0 10px", fontSize: "13px", color: "hsl(30 10% 60%)" }}>
                    Get notified when new packs drop.
                  </p>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={waitlistEmail}
                      onChange={e => { setWaitlistState("idle"); setWaitlistEmail(e.target.value); }}
                      onKeyDown={e => { if (e.key === "Enter") handleWaitlist(); }}
                      style={{
                        flex: 1, height: "40px", borderRadius: "10px",
                        border: "1px solid rgba(245,158,11,0.2)",
                        background: "hsl(30 20% 8%)",
                        color: "hsl(30 10% 92%)",
                        padding: "0 12px", fontSize: "13px", outline: "none",
                        WebkitTapHighlightColor: "transparent",
                      }}
                    />
                    <button
                      onClick={handleWaitlist}
                      disabled={waitlistState === "loading" || !waitlistEmail.trim()}
                      style={{
                        height: "40px", padding: "0 14px",
                        borderRadius: "10px", border: "none",
                        background: waitlistEmail.trim() ? "#f59e0b" : "hsl(30 20% 20%)",
                        color: waitlistEmail.trim() ? "#000" : "hsl(30 10% 50%)",
                        fontSize: "13px", fontWeight: 700,
                        cursor: waitlistEmail.trim() ? "pointer" : "default",
                        WebkitTapHighlightColor: "transparent",
                        whiteSpace: "nowrap",
                        transition: "background 0.15s",
                      }}
                    >
                      {waitlistState === "loading" ? "…" : "Send me updates →"}
                    </button>
                  </div>
                  {waitlistState === "error" && (
                    <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#f87171" }}>Something went wrong — try again.</p>
                  )}
                  <p style={{ margin: "10px 0 0", textAlign: "center" }}>
                    <button
                      onClick={onSignIn}
                      style={{
                        background: "none", border: "none",
                        color: "#f59e0b", fontSize: "13px", fontWeight: 600,
                        cursor: "pointer", textDecoration: "underline",
                        WebkitTapHighlightColor: "transparent", opacity: 0.8,
                      }}
                    >
                      Or create a free account →
                    </button>
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {/* ══ COMMUNITY ══ */}
        <div className="br-section" style={{ animationDelay: "360ms", marginBottom: "16px" }}>
          <button
            onClick={() => window.open(SKOOL_URL, "_blank", "noopener")}
            style={{
              width: "100%", padding: "16px",
              borderRadius: "16px",
              border: "1px solid rgba(245,158,11,0.15)",
              background: "hsl(30 20% 11%)",
              cursor: "pointer", textAlign: "left",
              display: "flex", alignItems: "center", gap: "12px",
              WebkitTapHighlightColor: "transparent",
              transition: "border-color 0.15s",
            }}
            onPointerEnter={e => { e.currentTarget.style.borderColor = "rgba(245,158,11,0.35)"; }}
            onPointerLeave={e => { e.currentTarget.style.borderColor = "rgba(245,158,11,0.15)"; }}
          >
            <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "center" }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <circle cx="14" cy="9" r="5" fill="hsl(30 10% 92%)" opacity="0.7"/>
                <path d="M6 26 C6 20 22 20 22 26" fill="hsl(30 10% 92%)" opacity="0.7"/>
              </svg>
            </span>
            <div>
              <p style={{ margin: "0 0 2px", fontSize: "13px", fontWeight: 700, color: "hsl(30 10% 92%)" }}>
                Join the Break Room community
              </p>
              <p style={{ margin: 0, fontSize: "13px", color: "hsl(30 10% 55%)" }}>
                Share lessons, tips, and survive together →
              </p>
            </div>
          </button>
        </div>

        {/* ══ NEXT STEPS ══ */}
        <div className="br-section" style={{ animationDelay: "410ms", marginBottom: "20px" }}>
          <p style={{ margin: "0 0 10px", fontSize: "13px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(245,158,11,0.5)", textAlign: "center" }}>
            What's next?
          </p>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={onTryAnother}
              style={{
                flex: 1, height: "50px", borderRadius: "14px",
                border: "1.5px solid rgba(245,158,11,0.3)",
                background: "transparent",
                color: "#f59e0b", fontSize: "13px", fontWeight: 700,
                cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                WebkitTapHighlightColor: "transparent",
                transition: "all 0.15s",
              }}
              onPointerDown={e => { e.currentTarget.style.transform = "scale(0.98)"; }}
              onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
              onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
            >
              🔀 Try another
            </button>
            <button
              onClick={onHome}
              style={{
                flex: 1, height: "50px", borderRadius: "14px",
                border: "none",
                background: "rgba(245,158,11,0.12)",
                color: "#f59e0b", fontSize: "13px", fontWeight: 700,
                cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                WebkitTapHighlightColor: "transparent",
                transition: "all 0.15s",
              }}
              onPointerDown={e => { e.currentTarget.style.transform = "scale(0.98)"; }}
              onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
              onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
            >
              🏠 Back home
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="br-section" style={{ animationDelay: "450ms", textAlign: "center", paddingBottom: "16px", opacity: 0.4 }}>
          <p style={{ margin: 0, fontSize: "13px", color: "hsl(30 10% 55%)" }}>
            PrepMergency · © {new Date().getFullYear()} Lourens Breytenbach
          </p>
        </div>
      </div>
    </div>
  );
}
