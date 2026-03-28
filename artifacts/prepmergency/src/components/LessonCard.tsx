import { useState, useEffect, useRef } from "react";
import type { LessonPlan } from "@workspace/api-client-react";
import type { CaiusMood } from "@/components/MascotSlot";
import { saveLesson, removeSavedLesson, isSavedLesson } from "@/lib/saved-lessons";
import { useAuth } from "@/contexts/AuthContext";
import LogLessonSheet from "./LogLessonSheet";
import ShareRow from "./ShareRow";
import { lessonSlug } from "@/lib/lesson-id";

function getApiBase(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

interface LessonRating {
  averageRating: number | null;
  totalLogs: number;
}

async function fetchLessonRating(slug: string): Promise<LessonRating> {
  const res = await fetch(`${getApiBase()}/api/lessons/${encodeURIComponent(slug)}/rating`);
  if (!res.ok) throw new Error("Failed to fetch rating");
  return res.json();
}

type LessonSource = "chaos" | "browse" | "saved" | "library";

const LARGE_TEXT_KEY = "prepmergency_large_text";
const FLAGGED_KEY = "prepmergency_flagged";

function useLargeText() {
  const [largeText, setLargeText] = useState(() => {
    try { return localStorage.getItem(LARGE_TEXT_KEY) === "1"; } catch { return false; }
  });
  useEffect(() => {
    if (largeText) {
      document.documentElement.classList.add("large-text");
    } else {
      document.documentElement.classList.remove("large-text");
    }
    try { localStorage.setItem(LARGE_TEXT_KEY, largeText ? "1" : "0"); } catch { /* ignore */ }
  }, [largeText]);
  return [largeText, setLargeText] as const;
}

function isLessonFlagged(lesson: LessonPlan): boolean {
  try {
    const existing = JSON.parse(localStorage.getItem(FLAGGED_KEY) ?? "[]");
    return existing.some((f: { title: string }) => f.title === lesson.title);
  } catch { return false; }
}

function flagLesson(lesson: LessonPlan) {
  try {
    const existing = JSON.parse(localStorage.getItem(FLAGGED_KEY) ?? "[]");
    if (!existing.some((f: { title: string }) => f.title === lesson.title)) {
      existing.push({ title: lesson.title, flaggedAt: new Date().toISOString() });
      localStorage.setItem(FLAGGED_KEY, JSON.stringify(existing));
    }
  } catch { /* ignore */ }
}

function unflagLesson(lesson: LessonPlan) {
  try {
    const existing = JSON.parse(localStorage.getItem(FLAGGED_KEY) ?? "[]");
    const updated = existing.filter((f: { title: string }) => f.title !== lesson.title);
    localStorage.setItem(FLAGGED_KEY, JSON.stringify(updated));
  } catch { /* ignore */ }
}

export function categoryStyle(category?: string): { bg: string; text: string } {
  switch (category) {
    case "Debate":      return { bg: "rgba(59,130,246,0.18)", text: "#93C5FD" };
    case "Storytelling": return { bg: "rgba(168,85,247,0.18)", text: "#D8B4FE" };
    case "Logic":       return { bg: "rgba(16,185,129,0.18)", text: "#6EE7B7" };
    case "Life Skills": return { bg: "rgba(245,158,11,0.18)", text: "#FCD34D" };
    case "Drawing":     return { bg: "rgba(236,72,153,0.18)", text: "#F9A8D4" };
    case "Group Game":  return { bg: "rgba(249,115,22,0.18)", text: "#FDBA74" };
    default:            return { bg: "rgba(139,155,180,0.18)", text: "#8B9BB4" };
  }
}

interface LessonCardProps {
  lesson: LessonPlan;
  source: LessonSource;
  dbSource?: "ai" | "community";
  onClose: () => void;
  onNext: () => void;
  nextLoading?: boolean;
  onRegenerateCalmer?: () => void;
  onSave?: () => void;
  onEndLesson?: () => void;
  onMoodChange?: (mood: CaiusMood) => void;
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

type DiffTab = "support" | "standard" | "extension";

const TOTAL_STEPS = 3;

const STAGE_LABELS = ["Your script", "What to do", "Timing & wrap-up", "Save & share"];

const VARIANT_PILLS: { key: "support" | "standard" | "extension"; label: string; color: string; bg: string; border: string }[] = [
  { key: "support",   label: "Support",   color: "#22c55e", bg: "rgba(34,197,94,0.15)",  border: "rgba(34,197,94,0.4)" },
  { key: "standard",  label: "Standard",  color: "hsl(var(--primary))", bg: "hsl(var(--primary)/0.15)", border: "hsl(var(--primary)/0.4)" },
  { key: "extension", label: "Extension", color: "#a855f7", bg: "rgba(168,85,247,0.15)", border: "rgba(168,85,247,0.4)" },
];

export default function LessonCard({ lesson, source, dbSource, onClose, onNext, nextLoading, onRegenerateCalmer, onSave, onEndLesson, onMoodChange }: LessonCardProps) {
  const { isLoggedIn } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const wasLoadingRef = useRef(false);

  useEffect(() => {
    if (nextLoading && !wasLoadingRef.current) {
      wasLoadingRef.current = true;
      onMoodChange?.("thinking");
    } else if (!nextLoading && wasLoadingRef.current) {
      wasLoadingRef.current = false;
      onMoodChange?.("happy");
    }
  }, [nextLoading, onMoodChange]);
  const [saved, setSaved] = useState(false);
  const [diffTab, setDiffTab] = useState<DiffTab>("standard");
  const [largeText, setLargeText] = useLargeText();
  const [flagState, setFlagState] = useState<"idle" | "flagged">(() => isLessonFlagged(lesson) ? "flagged" : "idle");
  const [diffOpen, setDiffOpen] = useState(false);
  const [logSheetOpen, setLogSheetOpen] = useState(false);
  const [loggedSuccess, setLoggedSuccess] = useState(false);
  const [rating, setRating] = useState<LessonRating | null>(null);
  const [showGoMessage, setShowGoMessage] = useState(false);
  const [stepsRevealed, setStepsRevealed] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [guideMode, setGuideMode] = useState(false);
  const [activeVariant, setActiveVariant] = useState<"support" | "standard" | "extension">("standard");
  const [whyOpen, setWhyOpen] = useState(false);
  const [shareState, setShareState] = useState<"idle" | "loading" | "copied">("idle");
  const tipsKey = `prepmergency_tips_${lesson.title}`;
  const cachedTipsRaw = (() => { try { return localStorage.getItem(tipsKey); } catch { return null; } })();
  const cachedTips: string[] | null = cachedTipsRaw ? JSON.parse(cachedTipsRaw) : null;
  const [claudeTips, setClaudeTips] = useState<string[] | null>(cachedTips);
  const [tipsExpanded, setTipsExpanded] = useState(!!cachedTips);
  const [tipLoading, setTipLoading] = useState(false);
  const [wisdomAction, setWisdomAction] = useState<string | null>(null);
  const [wisdomReply, setWisdomReply] = useState<string | null>(null);
  const [wisdomLoading, setWisdomLoading] = useState(false);
  type MCQQuestion = { id: number; question: string; optionA: string; optionB: string; optionC: string; optionD: string; correctAnswer: string; explanation: string };
  const [mcqQuestions, setMcqQuestions] = useState<MCQQuestion[] | null>(null);
  const [mcqLoading, setMcqLoading] = useState(false);
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, string>>({});
  const [mcqOpen, setMcqOpen] = useState(false);

  const fetchWisdomReply = async (action: "Deepen" | "Polish Script" | "Fresh Twist" | "Coach Tip") => {
    if (wisdomLoading) return;
    setWisdomAction(action);
    setWisdomReply(null);
    setWisdomLoading(true);
    try {
      const res = await fetch(`${getApiBase()}/api/voice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activity: lesson, action }),
      });
      if (res.status === 429) {
        setWisdomReply("You're moving fast! Give it a moment and try again.");
        return;
      }
      if (!res.ok) {
        setWisdomReply("Something went wrong — please try again.");
        return;
      }
      const data = await res.json();
      if (typeof data.reply === "string" && data.reply.length > 0) setWisdomReply(data.reply);
      else setWisdomReply("Something went wrong — please try again.");
    } catch {
      setWisdomReply("Could not connect. Please try again.");
    } finally {
      setWisdomLoading(false);
    }
  };

  const fetchMCQ = async () => {
    if (mcqOpen && mcqQuestions) { setMcqOpen(false); return; }
    if (mcqOpen) { setMcqOpen(false); return; }
    if (mcqLoading) return;
    if (mcqQuestions) { setMcqOpen(true); return; }
    setMcqLoading(true);
    try {
      const cat = encodeURIComponent(lesson.category ?? "");
      const res = await fetch(`${getApiBase()}/api/mcq/questions?category=${cat}&limit=3`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.questions) && data.questions.length > 0) {
          setMcqQuestions(data.questions);
          setMcqOpen(true);
        }
      }
    } catch { /* silent */ }
    setMcqLoading(false);
  };

  const fetchClaudeTips = async () => {
    if (tipLoading || claudeTips) { setTipsExpanded(true); return; }
    setTipLoading(true);
    try {
      const res = await fetch(`${getApiBase()}/api/teaching-tips`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonTitle: lesson.title,
          category: lesson.category,
          learningOutcome: lesson.learningOutcome,
        }),
      });
      const data = await res.json();
      if (data.tips?.length) {
        setClaudeTips(data.tips);
        setTipsExpanded(true);
        try { localStorage.setItem(tipsKey, JSON.stringify(data.tips)); } catch {}
      }
    } catch {}
    setTipLoading(false);
  };

  useEffect(() => {
    setSaved(isSavedLesson(lesson));
    setFlagState(isLessonFlagged(lesson) ? "flagged" : "idle");
    setDiffOpen(false);
    setDiffTab("standard");
    setLoggedSuccess(false);
    setRating(null);
    setStepsRevealed(0);
    setHasCompleted(false);
    setGuideMode(false);
    setActiveVariant("standard");
    setWhyOpen(false);
    const newKey = `prepmergency_tips_${lesson.title}`;
    const rawCached = (() => { try { return localStorage.getItem(newKey); } catch { return null; } })();
    const parsedCached: string[] | null = rawCached ? JSON.parse(rawCached) : null;
    setClaudeTips(parsedCached);
    setTipsExpanded(!!parsedCached);
    setTipLoading(false);
    setWisdomAction(null);
    setWisdomReply(null);
    setWisdomLoading(false);
    setMcqQuestions(null);
    setMcqLoading(false);
    setMcqAnswers({});
    setMcqOpen(false);
    const slug = lessonSlug(lesson);
    fetchLessonRating(slug)
      .then(setRating)
      .catch(() => {});
  }, [lesson]);

  useEffect(() => {
    if (stepsRevealed >= TOTAL_STEPS && !hasCompleted) {
      setHasCompleted(true);
    }
  }, [stepsRevealed]);

  const scrollToStage = (stage: number) => {
    const el = containerRef.current?.querySelector(`[data-stage="${stage}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleReplay = () => {
    setStepsRevealed(0);
    setHasCompleted(false);
    containerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFlag = () => {
    if (flagState === "flagged") {
      unflagLesson(lesson);
      setFlagState("idle");
    } else {
      flagLesson(lesson);
      setFlagState("flagged");
    }
  };

  const handlePrint = () => {
    window.print();
    setShowGoMessage(true);
    setTimeout(() => setShowGoMessage(false), 5000);
  };

  const handleShare = async () => {
    const lessonId = lesson.lessonId;
    if (!lessonId) return;
    setShareState("loading");
    try {
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      const shareUrl = `${window.location.origin}${base}?share=${lessonId}`;
      if (navigator.share) {
        await navigator.share({ title: lesson.title, text: lesson.learningOutcome, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
      }
      setShareState("copied");
      setTimeout(() => setShareState("idle"), 3000);
    } catch {
      setShareState("idle");
    }
  };

  const toggleSave = () => {
    if (saved) {
      removeSavedLesson(lesson);
      setSaved(false);
    } else {
      saveLesson(lesson);
      setSaved(true);
      onSave?.();
    }
  };

  const totalMins = lesson.timingBreakdown.reduce((acc, seg) => {
    const m = parseInt(seg.duration);
    return acc + (isNaN(m) ? 0 : m);
  }, 0);

  const catStyle = categoryStyle(lesson.category);

  const hasDiff = lesson.supportVariant || lesson.standardVariant || lesson.extensionVariant;

  const diffContent: Record<DiffTab, { label: string; color: string; bg: string; border: string; content: string | undefined }> = {
    support: {
      label: "Support",
      color: "#6EE7B7",
      bg: "rgba(16,185,129,0.1)",
      border: "rgba(16,185,129,0.25)",
      content: lesson.supportVariant,
    },
    standard: {
      label: "Standard",
      color: "#93C5FD",
      bg: "rgba(59,130,246,0.1)",
      border: "rgba(59,130,246,0.25)",
      content: lesson.standardVariant,
    },
    extension: {
      label: "Extension",
      color: "#D8B4FE",
      bg: "rgba(168,85,247,0.1)",
      border: "rgba(168,85,247,0.25)",
      content: lesson.extensionVariant,
    },
  };

  const active = diffContent[diffTab];

  const revealLabels = [
    "Show me what to do step by step →",
    "Show me the timing →",
    "Reveal the full lesson →",
  ];

  return (
    <div ref={containerRef} style={{
      height: "100dvh",
      overflowY: "auto",
      backgroundColor: "hsl(var(--background))",
      color: "hsl(var(--foreground))",
      display: "flex",
      flexDirection: "column",
    }}>
      <style>{`
        @keyframes lcReveal {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .lc-step-in { animation: lcReveal 0.35s ease both; }
        @keyframes completePulse {
          0%   { box-shadow: 0 0 0 0 rgba(34,197,94,0.55); }
          60%  { box-shadow: 0 0 0 18px rgba(34,197,94,0); }
          100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
        }
        @keyframes completeFadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes variantFade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
      <div
        data-print-hide
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          backgroundColor: "hsl(var(--card))",
          borderBottom: "1px solid hsl(var(--border))",
          padding: "10px 12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backdropFilter: "blur(12px)",
          gap: "6px",
        }}
      >
        <button
          onClick={onClose}
          aria-label="Back to main screen"
          style={{
            background: "none",
            border: "none",
            color: "hsl(var(--muted-foreground))",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: 600,
            padding: "8px 10px",
            minWidth: "48px",
            minHeight: "48px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            WebkitTapHighlightColor: "transparent",
            flexShrink: 0,
          }}
        >
          ← Back
        </button>

        <span style={{
          fontSize: "13px",
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: source === "chaos" ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
          flex: 1,
          textAlign: "center",
        }}>
          {source === "chaos" ? "Quick Lesson" : source === "saved" ? "Saved" : source === "library" ? "Library" : "AI Generated"}
        </span>

        <div style={{ display: "flex", alignItems: "center", gap: "2px", flexShrink: 0 }}>
          <button
            onClick={handleReplay}
            aria-label={hasCompleted ? "Explore lesson again" : "Replay lesson from start"}
            title={hasCompleted ? "Explore again" : "Replay"}
            style={{
              background: hasCompleted ? "hsl(var(--primary)/0.1)" : "none",
              border: hasCompleted ? "1px solid hsl(var(--primary)/0.3)" : "none",
              color: hasCompleted ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
              cursor: "pointer",
              padding: "6px 8px",
              minWidth: "48px",
              minHeight: "48px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "13px",
              fontWeight: 700,
              gap: "3px",
              WebkitTapHighlightColor: "transparent",
              transition: "all 0.2s",
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ fontSize: "14px" }}>↺</span>
            <span style={{ fontSize: "13px" }}>
              {hasCompleted ? "Explore again" : "Replay"}
            </span>
          </button>
          <button
            onClick={() => setGuideMode(g => {
              if (!g) setStepsRevealed(0);
              return !g;
            })}
            aria-label={guideMode ? "Switch to normal mode" : "Switch to Guide Me mode"}
            aria-pressed={guideMode}
            title={guideMode ? "Guide Me mode ON — tap to switch" : "Guide Me mode — manual step-through"}
            style={{
              background: guideMode ? "rgba(34,197,94,0.15)" : "none",
              border: guideMode ? "1px solid rgba(34,197,94,0.4)" : "none",
              color: guideMode ? "#22c55e" : "hsl(var(--muted-foreground))",
              cursor: "pointer",
              padding: "6px 8px",
              minWidth: "48px",
              minHeight: "48px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "13px",
              fontWeight: 700,
              gap: "3px",
              WebkitTapHighlightColor: "transparent",
              transition: "all 0.2s",
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ fontSize: "14px" }}>🗺</span>
            <span>Guide Me</span>
          </button>
          <button
            onClick={handlePrint}
            aria-label="Print / Save as PDF"
            title="Print or Save as PDF"
            style={{
              background: "none",
              border: "none",
              color: "hsl(var(--muted-foreground))",
              cursor: "pointer",
              padding: "8px",
              minWidth: "48px",
              minHeight: "48px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
          </button>
          <button
            onClick={() => setLargeText(!largeText)}
            aria-label={largeText ? "Disable large text" : "Enable large text"}
            aria-pressed={largeText}
            style={{
              background: largeText ? "hsl(var(--primary) / 0.15)" : "none",
              border: "none",
              color: largeText ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
              cursor: "pointer",
              padding: "8px",
              minWidth: "48px",
              minHeight: "48px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "13px",
              fontWeight: 700,
              WebkitTapHighlightColor: "transparent",
              transition: "all 0.15s",
            }}
          >
            Aa
          </button>
          {lesson.lessonId && (
            <button
              onClick={handleShare}
              aria-label={shareState === "copied" ? "Link copied!" : "Share this lesson"}
              title={shareState === "copied" ? "Copied!" : "Share lesson link"}
              style={{
                background: shareState === "copied" ? "hsl(var(--primary) / 0.15)" : "none",
                border: "none",
                color: shareState === "copied" ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                cursor: shareState === "loading" ? "wait" : "pointer",
                padding: "8px",
                minWidth: "48px",
                minHeight: "48px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                WebkitTapHighlightColor: "transparent",
                transition: "all 0.15s",
                fontSize: shareState === "copied" ? "13px" : undefined,
                fontWeight: shareState === "copied" ? 700 : undefined,
              }}
            >
              {shareState === "copied" ? "✓" : shareState === "loading" ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" style={{ opacity: 0.5 }}>
                  <circle cx="12" cy="12" r="10" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              )}
            </button>
          )}
          <button
            onClick={toggleSave}
            aria-label={saved ? "Remove from saved" : "Save lesson"}
            style={{
              background: "none",
              border: "none",
              color: saved ? "#2ECC71" : "hsl(var(--muted-foreground))",
              cursor: "pointer",
              padding: "8px",
              minWidth: "48px",
              minHeight: "48px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              WebkitTapHighlightColor: "transparent",
              transition: "color 0.15s",
            }}
          >
            {saved ? <BookmarkFilledIcon /> : <BookmarkIcon />}
          </button>
        </div>
      </div>

      

      <div data-lesson-content style={{ flex: 1, padding: "20px 16px 120px", maxWidth: "var(--pm-container-width, 600px)", margin: "0 auto", width: "100%" }}>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
          <span style={{
            fontSize: "14px",
            fontWeight: 700,
            padding: "4px 10px",
            borderRadius: "8px",
            backgroundColor: catStyle.bg,
            color: catStyle.text,
            letterSpacing: "0.04em",
          }}>
            {lesson.category ?? "Activity"}
          </span>
          {totalMins > 0 && (
            <span style={{
              fontSize: "14px",
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: "8px",
              backgroundColor: "hsl(var(--muted))",
              color: "hsl(var(--muted-foreground))",
            }}>
              {totalMins} min
            </span>
          )}
          {lesson.materialsNeeded && (
            <span style={{
              fontSize: "14px",
              fontWeight: 600,
              padding: "4px 10px",
              borderRadius: "8px",
              backgroundColor: "hsl(var(--muted))",
              color: "hsl(var(--muted-foreground))",
            }}>
              {lesson.materialsNeeded}
            </span>
          )}
          {dbSource && (
            <span style={{
              fontSize: "13px",
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: "8px",
              backgroundColor: dbSource === "ai" ? "rgba(59,130,246,0.15)" : "rgba(16,185,129,0.15)",
              color: dbSource === "ai" ? "#93C5FD" : "#6EE7B7",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}>
              {dbSource === "ai" ? "AI-generated" : "Community"}
            </span>
          )}
          {rating && rating.totalLogs > 0 && rating.averageRating !== null && (
            <span style={{
              fontSize: "14px",
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: "8px",
              backgroundColor: rating.averageRating >= 4.5 ? "rgba(245,158,11,0.15)" : "hsl(var(--muted))",
              color: rating.averageRating >= 4.5 ? "#F59E0B" : "hsl(var(--muted-foreground))",
              border: rating.averageRating >= 4.5 ? "1px solid rgba(245,158,11,0.3)" : "none",
            }}>
              {rating.averageRating.toFixed(1)} ({rating.totalLogs})
            </span>
          )}
        </div>

        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(24px, 6vw, 32px)",
          fontWeight: 800,
          lineHeight: 1.15,
          margin: "0 0 16px",
          color: "hsl(var(--foreground))",
          letterSpacing: "-0.02em",
        }}>
          {lesson.title}
        </h1>

        {lesson.learningOutcome && (
          <div style={{
            background: "linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(16,185,129,0.05) 100%)",
            border: "1.5px solid rgba(16,185,129,0.3)",
            borderRadius: "18px",
            padding: "20px 22px 22px",
            marginBottom: "20px",
            textAlign: "center",
          }}>
            <p style={{
              fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em",
              textTransform: "uppercase", color: "#6EE7B7",
              margin: "0 0 10px",
            }}>
              Here is what we will learn today
            </p>
            <p style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(20px, 5vw, 28px)",
              fontWeight: 800,
              lineHeight: 1.35,
              color: "hsl(var(--foreground))",
              margin: 0,
              letterSpacing: "-0.02em",
            }}>
              {lesson.learningOutcome}
            </p>
          </div>
        )}

        {lesson.wordOfTheDay && (
          <div style={{
            backgroundColor: "rgba(245,158,11,0.1)",
            border: "1px solid rgba(245,158,11,0.2)",
            borderRadius: "14px",
            padding: "14px 18px",
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
          }}>
            <div>
              <p style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#FCD34D", margin: "0 0 2px" }}>
                Today's word to use
              </p>
              <p style={{ fontSize: "18px", fontWeight: 800, color: "hsl(var(--foreground))", margin: "0 0 2px" }}>
                {lesson.wordOfTheDay}
              </p>
              <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: 0 }}>
                Can you use it in a sentence today?
              </p>
            </div>
          </div>
        )}

        <div
          data-stage="1"
          style={{
          backgroundColor: "hsl(var(--primary) / 0.12)",
          border: "1px solid hsl(var(--primary) / 0.3)",
          borderRadius: "14px",
          padding: "20px",
          marginBottom: "16px",
        }}>
          <p style={{
            fontSize: "13px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "hsl(var(--primary))",
            margin: "0 0 12px",
          }}>
            Your opening script — say this as you walk in:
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
          marginBottom: "20px",
          display: "flex",
          gap: "10px",
        }}>
          <div>
            <p style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#FCD34D", margin: "0 0 6px" }}>
              Teacher tip — this will help you:
            </p>
            <p style={{ fontSize: "16px", lineHeight: 1.6, color: "hsl(var(--foreground))", margin: 0 }}>
              {lesson.authorityTip}
            </p>
          </div>
        </div>

        {/* ── Variant Explorer — always visible, no step required ── */}
        {hasDiff && (
          <div style={{ marginBottom: "24px" }}>
            <p style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", margin: "0 0 8px" }}>
              Adapt for your learners:
            </p>
            <div style={{ display: "flex", gap: "6px", marginBottom: "10px" }}>
              {VARIANT_PILLS.map(pill => {
                const isActive = activeVariant === pill.key;
                return (
                  <button
                    key={pill.key}
                    onClick={() => setActiveVariant(pill.key)}
                    aria-pressed={isActive}
                    aria-label={`Show ${pill.label} variant`}
                    style={{
                      flex: 1,
                      padding: "8px 6px",
                      minHeight: "48px",
                      borderRadius: "10px",
                      border: `1px solid ${isActive ? pill.border : "hsl(var(--border))"}`,
                      backgroundColor: isActive ? pill.bg : "transparent",
                      color: isActive ? pill.color : "hsl(var(--muted-foreground))",
                      fontSize: "14px",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "4px",
                      transition: "all 0.2s ease",
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
            <div
              key={activeVariant}
              style={{
                backgroundColor: VARIANT_PILLS.find(p => p.key === activeVariant)?.bg ?? "hsl(var(--muted))",
                border: `1px solid ${VARIANT_PILLS.find(p => p.key === activeVariant)?.border ?? "hsl(var(--border))"}`,
                borderRadius: "12px",
                padding: "14px 16px",
                animation: "variantFade 0.25s ease both",
              }}
            >
              <p style={{ fontSize: "16px", lineHeight: 1.65, color: "hsl(var(--foreground))", margin: 0 }}>
                {activeVariant === "support" ? (lesson.supportVariant ?? "—")
                  : activeVariant === "extension" ? (lesson.extensionVariant ?? "—")
                  : (lesson.standardVariant ?? "—")}
              </p>
            </div>
          </div>
        )}

        {stepsRevealed >= 1 && (
          <div data-stage="2" className="lc-step-in" style={{ marginBottom: "24px" }}>
            <p style={{
              fontSize: "14px",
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
                    fontSize: "16px",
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
        )}

        {/* Claude Teaching Tips — step 3 */}
        {stepsRevealed >= 3 && (
        <div className="lc-step-in" style={{
          background: "linear-gradient(145deg, hsl(252 50% 12%) 0%, hsl(252 50% 9%) 100%)",
          border: "1.5px solid hsl(252 60% 35% / 0.5)",
          borderRadius: "16px",
          padding: "16px",
          marginBottom: "20px",
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: "linear-gradient(90deg, #818cf8, #a78bfa)" }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: claudeTips && tipsExpanded ? "12px" : "0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "13px", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#818cf8" }}>
                Teaching Tips
              </span>
              <span style={{ fontSize: "13px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: "#a78bfa", background: "hsl(252 60% 25% / 0.5)", padding: "2px 7px", borderRadius: "8px" }}>
                Powered by Claude
              </span>
            </div>
            {claudeTips && (
              <button
                onClick={() => setTipsExpanded(prev => !prev)}
                style={{ background: "none", border: "none", color: "#a78bfa", fontSize: "13px", fontWeight: 600, cursor: "pointer", padding: "6px 8px", minHeight: "48px", WebkitTapHighlightColor: "transparent" }}
              >
                {tipsExpanded ? "▲" : "▼"}
              </button>
            )}
          </div>
          {claudeTips && tipsExpanded ? (
            <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
              {claudeTips.map((tip, i) => (
                <li key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <span style={{ flexShrink: 0, width: "20px", height: "20px", borderRadius: "50%", background: "hsl(252 60% 30% / 0.6)", color: "#c4b5fd", fontSize: "13px", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                  <p style={{ margin: 0, color: "hsl(var(--foreground)/0.85)", fontSize: "16px", lineHeight: 1.6 }}>{tip}</p>
                </li>
              ))}
            </ol>
          ) : !claudeTips ? (
            <button
              onClick={fetchClaudeTips}
              disabled={tipLoading}
              style={{
                width: "100%", minHeight: "48px", borderRadius: "10px", marginTop: "10px",
                border: "1px solid hsl(252 60% 40% / 0.4)",
                background: tipLoading ? "hsl(252 60% 20% / 0.5)" : "hsl(252 60% 25% / 0.4)",
                color: "#c4b5fd", fontSize: "16px", fontWeight: 600,
                cursor: tipLoading ? "default" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                WebkitTapHighlightColor: "transparent", transition: "background 0.15s",
              }}
            >
              {tipLoading ? <>Claude is thinking…</> : <>Get 3 teaching tips from Claude</>}
            </button>
          ) : null}
        </div>
        )}

        {/* Step 2: timing, extension, learner output */}
        {stepsRevealed >= 2 && (
          <div data-stage="3" className="lc-step-in">
            <div style={{
              borderTop: "1px solid hsl(var(--border))",
              paddingTop: "20px",
              marginBottom: "20px",
            }}>
              <p style={{
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "hsl(var(--muted-foreground))",
                margin: "0 0 10px",
              }}>
                If they finish early
              </p>
              <p style={{ fontSize: "16px", lineHeight: 1.65, color: "hsl(var(--foreground))", margin: 0 }}>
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
                  fontSize: "13px",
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
                        fontSize: "16px",
                        fontWeight: 700,
                        color: "hsl(var(--primary))",
                      }}>
                        {seg.duration}
                      </span>
                      <span style={{ fontSize: "16px", color: "hsl(var(--muted-foreground))", fontWeight: 600, flexShrink: 0 }}>
                        {seg.phase}
                      </span>
                      <span style={{ fontSize: "16px", color: "hsl(var(--muted-foreground))" }}>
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
                marginBottom: "20px",
              }}>
                <p style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "hsl(var(--muted-foreground))",
                  margin: "0 0 8px",
                }}>
                  What learners produce
                </p>
                <p style={{ fontSize: "16px", lineHeight: 1.6, color: "hsl(var(--muted-foreground))", margin: 0 }}>
                  {lesson.learnerOutput}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Stage 4 guaranteed scroll anchor — always present when step 3 is revealed */}
        {stepsRevealed >= 3 && (
          <div data-stage="4" style={{ height: 0, overflow: "hidden" }} aria-hidden="true" />
        )}

        {/* Step 3: differentiation, closing, wisdom, share */}
        {stepsRevealed >= 3 && hasDiff && (
          <div style={{
            borderTop: "1px solid hsl(var(--border))",
            paddingTop: "20px",
            marginBottom: "20px",
          }}>
            <button
              onClick={() => setDiffOpen((o) => !o)}
              aria-expanded={diffOpen}
              aria-label={diffOpen ? "Hide differentiation variants" : "Show differentiation variants"}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "4px 0 12px",
                minHeight: "48px",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              <p style={{
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: "hsl(var(--muted-foreground))",
                margin: 0,
              }}>
                Adapt this lesson for different learners
              </p>
              <span style={{
                fontSize: "13px",
                color: "hsl(var(--muted-foreground))",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                fontWeight: 600,
              }}>
                {diffOpen ? "Hide ▲" : "Show ▼"}
              </span>
            </button>
            {diffOpen && (
              <>
                <div style={{ display: "flex", gap: "6px", marginBottom: "12px" }}>
                  {(["support", "standard", "extension"] as DiffTab[]).map((tab) => {
                    const t = diffContent[tab];
                    const isActive = diffTab === tab;
                    return (
                      <button
                        key={tab}
                        onClick={() => setDiffTab(tab)}
                        aria-label={`Show ${t.label} variant`}
                        aria-pressed={isActive}
                        style={{
                          flex: 1,
                          padding: "8px 4px",
                          minHeight: "48px",
                          borderRadius: "10px",
                          border: `1px solid ${isActive ? t.border : "hsl(var(--border))"}`,
                          backgroundColor: isActive ? t.bg : "transparent",
                          color: isActive ? t.color : "hsl(var(--muted-foreground))",
                          fontSize: "14px",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "4px",
                          transition: "all 0.15s",
                          WebkitTapHighlightColor: "transparent",
                        }}
                      >
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div style={{
                  backgroundColor: active.bg,
                  border: `1px solid ${active.border}`,
                  borderRadius: "12px",
                  padding: "14px 16px",
                  minHeight: "60px",
                }}>
                  <p style={{ fontSize: "16px", lineHeight: 1.65, color: "hsl(var(--foreground))", margin: 0 }}>
                    {active.content ?? "—"}
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* "Why It Works" collapsible — step 3 */}
        {stepsRevealed >= 3 && lesson.whyItWorks && (
          <div className="lc-step-in" style={{
            borderTop: "1px solid hsl(var(--border))",
            paddingTop: "16px",
            marginBottom: "16px",
          }}>
            <button
              onClick={() => setWhyOpen(o => !o)}
              aria-expanded={whyOpen}
              aria-label={whyOpen ? "Hide why this works" : "Show why this works"}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "4px 0 8px",
                minHeight: "48px",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", fontWeight: 700, color: "hsl(var(--foreground))" }}>
                Why this works
              </span>
              <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 600 }}>
                {whyOpen ? "▲ Hide" : "▼ Show"}
              </span>
            </button>
            {whyOpen && (
              <div style={{
                backgroundColor: "hsl(var(--muted))",
                borderRadius: "10px",
                padding: "12px 14px",
                animation: "completeFadeIn 0.25s ease both",
              }}>
                <p style={{ fontSize: "16px", lineHeight: 1.65, color: "hsl(var(--foreground)/0.8)", margin: 0 }}>
                  {lesson.whyItWorks}
                </p>
              </div>
            )}
          </div>
        )}

        {stepsRevealed >= 3 && lesson.closingRitual && (
          <div className="lc-step-in" style={{
            borderTop: "1px solid hsl(var(--border))",
            paddingTop: "20px",
            marginBottom: "8px",
          }}>
            <p style={{
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "hsl(var(--muted-foreground))",
              margin: "0 0 8px",
            }}>
              Closing ritual
            </p>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              backgroundColor: "hsl(var(--muted))",
              borderRadius: "10px",
              padding: "12px 14px",
            }}>
              <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "center" }}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <rect x="2" y="10" width="3" height="8" rx="1.5" fill="hsl(var(--muted-foreground))" opacity="0.6"/>
                  <rect x="6" y="6" width="3" height="12" rx="1.5" fill="hsl(var(--muted-foreground))" opacity="0.6"/>
                  <rect x="10" y="4" width="3" height="14" rx="1.5" fill="hsl(var(--muted-foreground))" opacity="0.6"/>
                  <rect x="14" y="6" width="3" height="12" rx="1.5" fill="hsl(var(--muted-foreground))" opacity="0.6"/>
                </svg>
              </span>
              <p style={{ fontSize: "16px", lineHeight: 1.55, color: "hsl(var(--foreground))", margin: 0, fontWeight: 600 }}>
                {lesson.closingRitual}
              </p>
            </div>
          </div>
        )}

        {/* Calm Wisdom Companion — step 3 */}
        {stepsRevealed >= 3 && (
        <div className="lc-step-in" data-print-hide style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "10px" }}>
            <span style={{
              fontSize: "13px", fontWeight: 800, letterSpacing: "0.1em",
              textTransform: "uppercase", color: "hsl(var(--muted-foreground))",
            }}>
              Calm Wisdom Companion
            </span>
            <span style={{
              fontSize: "13px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase",
              color: "#a3e635", background: "rgba(163,230,53,0.1)",
              padding: "2px 6px", borderRadius: "6px",
            }}>
              Grok
            </span>
          </div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {(["Deepen", "Polish Script", "Fresh Twist", "Coach Tip"] as const).map((label) => {
              const action = label as "Deepen" | "Polish Script" | "Fresh Twist" | "Coach Tip";
              const isActive = wisdomAction === action;
              const isLoading = isActive && wisdomLoading;
              return (
                <button
                  key={action}
                  onClick={() => fetchWisdomReply(action)}
                  disabled={wisdomLoading}
                  aria-label={`${action}: get Calm Wisdom Companion advice`}
                  aria-pressed={isActive && !wisdomLoading}
                  style={{
                    padding: "7px 12px",
                    borderRadius: "20px",
                    border: `1px solid ${isActive ? "rgba(163,230,53,0.45)" : "hsl(var(--border))"}`,
                    backgroundColor: isActive ? "rgba(163,230,53,0.1)" : "transparent",
                    color: isActive ? "#a3e635" : "hsl(var(--muted-foreground))",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: wisdomLoading ? "not-allowed" : "pointer",
                    transition: "all 0.15s",
                    WebkitTapHighlightColor: "transparent",
                    opacity: wisdomLoading && !isActive ? 0.5 : 1,
                    whiteSpace: "nowrap",
                  }}
                >
                  {isLoading ? "…" : label}
                </button>
              );
            })}
          </div>
          {(wisdomReply || (wisdomLoading && wisdomAction)) && (
            <div style={{
              marginTop: "12px",
              background: "linear-gradient(145deg, rgba(163,230,53,0.06) 0%, rgba(163,230,53,0.03) 100%)",
              border: "1px solid rgba(163,230,53,0.2)",
              borderRadius: "14px",
              padding: "12px 16px 14px",
              position: "relative",
              overflow: "hidden",
            }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "1.5px", background: "linear-gradient(90deg, rgba(163,230,53,0.6), rgba(163,230,53,0.1))" }} />
              <p style={{
                fontSize: "13px", fontWeight: 800, letterSpacing: "0.1em",
                textTransform: "uppercase", color: "#a3e635",
                margin: "0 0 8px", opacity: 0.8,
              }}>
                Calm Wisdom Companion
              </p>
              <p style={{
                fontSize: "16px", lineHeight: 1.7,
                color: wisdomLoading ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))",
                margin: 0,
                fontStyle: wisdomLoading ? "italic" : "normal",
              }}>
                {wisdomLoading ? "Finding the right words for you…" : wisdomReply}
              </p>
            </div>
          )}
        </div>
        )}

        {/* ── MCQ Practice — step 3 ── */}
        {stepsRevealed >= 3 && (
          <div className="lc-step-in" data-print-hide style={{ marginBottom: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
              <span style={{ fontSize: "13px", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))" }}>
                Practice Quiz
              </span>
              <span style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: "hsl(var(--primary))", background: "hsl(var(--primary)/0.1)", padding: "2px 6px", borderRadius: "6px" }}>
                {lesson.category ?? "MCQ"}
              </span>
            </div>
            <button
              onClick={fetchMCQ}
              disabled={mcqLoading}
              aria-label={mcqOpen ? "Hide practice questions" : "Load practice quiz questions"}
              style={{
                width: "100%", padding: "10px 14px", borderRadius: "12px",
                border: `1px solid ${mcqOpen ? "hsl(var(--primary)/0.4)" : "hsl(var(--border))"}`,
                backgroundColor: mcqOpen ? "hsl(var(--primary)/0.08)" : "transparent",
                color: mcqOpen ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                fontSize: "13px", fontWeight: 700, cursor: mcqLoading ? "wait" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                transition: "all 0.15s", WebkitTapHighlightColor: "transparent",
              }}
            >
              {mcqLoading ? "Loading questions…" : mcqOpen ? "▲ Hide practice questions" : "🎯 Practice with 3 quiz questions"}
            </button>
            {mcqOpen && mcqQuestions && mcqQuestions.length > 0 && (
              <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "16px" }}>
                {mcqQuestions.map((q, qi) => {
                  const chosen = mcqAnswers[q.id];
                  const isCorrect = chosen === q.correctAnswer;
                  const opts: [string, string][] = [["A", q.optionA], ["B", q.optionB], ["C", q.optionC], ["D", q.optionD]];
                  return (
                    <div key={q.id} style={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "14px", padding: "14px 14px 10px", position: "relative" }}>
                      <p style={{ fontSize: "14px", fontWeight: 700, lineHeight: 1.5, margin: "0 0 10px", color: "hsl(var(--foreground))" }}>
                        <span style={{ color: "hsl(var(--primary))", marginRight: "6px" }}>Q{qi + 1}.</span>
                        {q.question}
                      </p>
                      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                        {opts.map(([letter, text]) => {
                          const isChosen = chosen === letter;
                          const isCorrectOpt = letter === q.correctAnswer;
                          let bg = "transparent";
                          let borderColor = "hsl(var(--border))";
                          let color = "hsl(var(--foreground))";
                          if (chosen) {
                            if (isCorrectOpt) { bg = "rgba(34,197,94,0.12)"; borderColor = "rgba(34,197,94,0.5)"; color = "#22c55e"; }
                            else if (isChosen) { bg = "rgba(239,68,68,0.1)"; borderColor = "rgba(239,68,68,0.4)"; color = "#f87171"; }
                            else { color = "hsl(var(--muted-foreground))"; }
                          }
                          return (
                            <button
                              key={letter}
                              disabled={!!chosen}
                              onClick={() => setMcqAnswers(a => ({ ...a, [q.id]: letter }))}
                              style={{
                                width: "100%", textAlign: "left", padding: "8px 12px", borderRadius: "10px",
                                border: `1px solid ${borderColor}`, background: bg, color,
                                fontSize: "13px", fontWeight: isChosen || (chosen && isCorrectOpt) ? 700 : 500,
                                cursor: chosen ? "default" : "pointer", transition: "all 0.15s",
                                WebkitTapHighlightColor: "transparent", display: "flex", gap: "8px", alignItems: "flex-start",
                              }}
                            >
                              <span style={{ fontWeight: 800, flexShrink: 0, opacity: chosen && !isChosen && !isCorrectOpt ? 0.4 : 1 }}>{letter}.</span>
                              <span style={{ lineHeight: 1.4, opacity: chosen && !isChosen && !isCorrectOpt ? 0.5 : 1 }}>{text}</span>
                            </button>
                          );
                        })}
                      </div>
                      {chosen && (
                        <div style={{ marginTop: "10px", padding: "8px 12px", borderRadius: "10px", background: isCorrect ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.07)", borderTop: `1px solid ${isCorrect ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"}` }}>
                          <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: isCorrect ? "#22c55e" : "#f87171" }}>
                            {isCorrect ? "✓ Correct!" : `✗ Correct answer: ${q.correctAnswer}`}
                          </p>
                          {q.explanation && (
                            <p style={{ margin: "4px 0 0", fontSize: "12px", lineHeight: 1.5, color: "hsl(var(--muted-foreground))" }}>
                              {q.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                {Object.keys(mcqAnswers).length === mcqQuestions.length && (
                  <p style={{ textAlign: "center", fontSize: "13px", fontWeight: 700, color: "hsl(var(--primary))", margin: "4px 0 0" }}>
                    {mcqQuestions.filter(q => mcqAnswers[q.id] === q.correctAnswer).length} / {mcqQuestions.length} correct — visit the MCQ Quiz tab for more!
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Share — step 3 */}
        {stepsRevealed >= 3 && (
          <div className="lc-step-in" data-print-hide style={{
            borderTop: "1px solid hsl(var(--border))",
            paddingTop: "16px",
            marginBottom: "8px",
            textAlign: "center",
          }}>
            <p style={{
              fontSize: "13px", fontWeight: 700, color: "hsl(var(--muted-foreground))",
              letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 8px",
            }}>
              Share with a colleague
            </p>
            <ShareRow
              message={`Just used PrepMergency to save my lesson in 60 seconds 🚨 "${lesson.title}" — try it free!`}
              url="https://lesson-generator.replit.app"
              compact
            />
          </div>
        )}
      </div>

      <div
        data-print-hide
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "8px 12px calc(8px + env(safe-area-inset-bottom, 0px))",
          backgroundColor: "hsl(var(--card))",
          borderTop: "1px solid hsl(var(--border))",
          backdropFilter: "blur(12px)",
          animation: hasCompleted ? "completePulse 0.8s ease" : "none",
        }}
      >
        {/* Step progress — track + label */}
        {!hasCompleted && (
          <div style={{ marginBottom: "6px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "4px" }}>
              {[0, 1, 2, 3].map((stageIdx) => {
                const isActive = stepsRevealed === stageIdx;
                const isFilled = stepsRevealed > stageIdx;
                return (
                  <div key={stageIdx} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                    <button
                      onClick={() => stepsRevealed >= stageIdx ? scrollToStage(stageIdx + 1) : undefined}
                      disabled={stepsRevealed < stageIdx}
                      aria-label={`Stage ${stageIdx + 1}: ${STAGE_LABELS[stageIdx]}`}
                      style={{
                        width: isActive ? "14px" : "10px",
                        height: isActive ? "14px" : "10px",
                        flexShrink: 0,
                        borderRadius: "50%",
                        border: "none",
                        backgroundColor: isFilled ? "hsl(var(--primary))" : isActive ? "hsl(var(--primary))" : "hsl(var(--border))",
                        boxShadow: isActive ? "0 0 0 3px hsl(var(--primary)/0.25)" : "none",
                        cursor: stepsRevealed >= stageIdx ? "pointer" : "default",
                        transition: "all 0.3s ease",
                        padding: 0,
                        WebkitTapHighlightColor: "transparent",
                      }}
                    />
                    {stageIdx < 3 && (
                      <div style={{
                        flex: 1, height: "2px", marginLeft: "4px",
                        backgroundColor: isFilled ? "hsl(var(--primary))" : "hsl(var(--border))",
                        transition: "background-color 0.3s ease",
                      }} />
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontStyle: "italic" }}>
                Step {Math.min(stepsRevealed + 1, 4)} of 4 — {STAGE_LABELS[Math.min(stepsRevealed, 3)]}
              </span>
            </div>
          </div>
        )}
        {hasCompleted && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "6px" }}>
            <div style={{ flex: 1, height: "2px", background: "#22c55e", borderRadius: "2px" }} />
            <span style={{ fontSize: "13px", fontWeight: 700, color: "#22c55e", whiteSpace: "nowrap" }}>✓ All 4 steps complete</span>
            <div style={{ flex: 1, height: "2px", background: "#22c55e", borderRadius: "2px" }} />
          </div>
        )}

        {/* Feedback messages */}
        {showGoMessage && (
          <p style={{ textAlign: "center", fontSize: "14px", fontWeight: 800, color: "hsl(var(--primary))", margin: "0 0 8px", fontFamily: "var(--font-display)" }}>
            You've got this, teacher!
          </p>
        )}
        {shareState === "copied" && (
          <p style={{ textAlign: "center", fontSize: "13px", color: "#2ECC71", margin: "0 0 8px", fontWeight: 600 }}>
            ✓ Link copied — share it with a colleague!
          </p>
        )}
        {flagState === "flagged" && (
          <p style={{ textAlign: "center", fontSize: "13px", color: "#F87171", margin: "0 0 8px" }}>
            Flagged — tap again to remove the flag.
          </p>
        )}
        {loggedSuccess && (
          <p style={{ textAlign: "center", fontSize: "13px", color: "#2ECC71", margin: "0 0 8px", fontWeight: 600 }}>
            ✓ Lesson logged!
          </p>
        )}

        {stepsRevealed < TOTAL_STEPS ? (
          /* ── BUILDING ── */
          guideMode ? (
            /* Guide Me mode: Back | step label | Next */
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{
                  fontSize: "13px", fontWeight: 700,
                  color: "#22c55e",
                  background: "rgba(34,197,94,0.1)",
                  border: "1px solid rgba(34,197,94,0.3)",
                  borderRadius: "20px",
                  padding: "4px 12px",
                  letterSpacing: "0.02em",
                }}>
                  Step {stepsRevealed + 1} of 4 — {STAGE_LABELS[stepsRevealed]}
                </span>
              </div>
              <div style={{ display: "flex", gap: "8px", alignItems: "stretch" }}>
                <button
                  onClick={() => setStepsRevealed(s => Math.max(0, s - 1))}
                  disabled={stepsRevealed === 0}
                  aria-label="Go back to previous step"
                  style={{
                    flexShrink: 0, padding: "12px 16px", minHeight: "54px",
                    borderRadius: "14px",
                    border: "1px solid hsl(var(--border))",
                    backgroundColor: stepsRevealed === 0 ? "transparent" : "hsl(var(--card))",
                    color: stepsRevealed === 0 ? "hsl(var(--muted-foreground)/0.3)" : "hsl(var(--muted-foreground))",
                    fontSize: "16px", fontWeight: 700,
                    cursor: stepsRevealed === 0 ? "default" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "4px",
                    transition: "all 0.15s", WebkitTapHighlightColor: "transparent",
                    opacity: stepsRevealed === 0 ? 0.35 : 1,
                  }}
                  onPointerDown={e => { if (stepsRevealed > 0) e.currentTarget.style.opacity = "0.7"; }}
                  onPointerUp={e => { e.currentTarget.style.opacity = stepsRevealed === 0 ? "0.35" : "1"; }}
                  onPointerLeave={e => { e.currentTarget.style.opacity = stepsRevealed === 0 ? "0.35" : "1"; }}
                >
                  ← Back
                </button>
                <button
                  onClick={() => setStepsRevealed(s => Math.min(TOTAL_STEPS, s + 1))}
                  aria-label={`Advance to ${STAGE_LABELS[stepsRevealed + 1] ?? "complete lesson"}`}
                  style={{
                    flex: 1, padding: "14px 16px", minHeight: "54px",
                    borderRadius: "14px", border: "none",
                    background: "linear-gradient(135deg, #22c55e, #16a34a)",
                    color: "#fff", fontSize: "16px", fontWeight: 800,
                    cursor: "pointer", display: "flex", alignItems: "center",
                    justifyContent: "center", gap: "6px",
                    transition: "opacity 0.15s",
                    WebkitTapHighlightColor: "transparent",
                  }}
                  onPointerDown={e => { e.currentTarget.style.transform = "scale(0.97)"; }}
                  onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
                  onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
                >
                  Next →
                </button>
              </div>
            </div>
          ) : (
            /* Normal mode: flag | save | reveal */
            <div style={{ display: "flex", gap: "8px", alignItems: "stretch" }}>
              <button
                onClick={handleFlag}
                aria-label={flagState === "flagged" ? "Remove flag" : "Flag lesson"}
                aria-pressed={flagState === "flagged"}
                style={{
                  flexShrink: 0, padding: "10px", minWidth: "44px", minHeight: "44px",
                  borderRadius: "12px",
                  border: `1px solid ${flagState === "flagged" ? "rgba(239,68,68,0.35)" : "hsl(var(--border))"}`,
                  backgroundColor: flagState === "flagged" ? "rgba(239,68,68,0.1)" : "hsl(var(--card))",
                  color: flagState === "flagged" ? "#F87171" : "hsl(var(--muted-foreground))",
                  fontSize: "18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s", WebkitTapHighlightColor: "transparent",
                }}
              >🚩</button>

              <button
                onClick={toggleSave}
                aria-label={saved ? "Remove from saved" : "Save lesson"}
                style={{
                  flexShrink: 0, padding: "10px", minWidth: "44px", minHeight: "44px",
                  borderRadius: "12px",
                  border: `1px solid ${saved ? "#2ECC71" : "hsl(var(--border))"}`,
                  backgroundColor: saved ? "rgba(46,204,113,0.12)" : "hsl(var(--card))",
                  color: saved ? "#2ECC71" : "hsl(var(--muted-foreground))",
                  fontSize: "18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s", WebkitTapHighlightColor: "transparent",
                }}
              >
                {saved ? <BookmarkFilledIcon /> : <BookmarkIcon />}
              </button>

              <button
                onClick={() => setStepsRevealed(s => Math.min(TOTAL_STEPS, s + 1))}
                aria-label={revealLabels[stepsRevealed] || "Reveal next step"}
                style={{
                  flex: 1, padding: "10px 12px", minHeight: "44px",
                  borderRadius: "12px", border: "none",
                  background: "hsl(var(--primary))",
                  color: "#fff", fontSize: "14px", fontWeight: 700,
                  cursor: "pointer", display: "flex", alignItems: "center",
                  justifyContent: "center", gap: "6px",
                  letterSpacing: "-0.01em",
                  transition: "opacity 0.15s",
                  WebkitTapHighlightColor: "transparent",
                  whiteSpace: "nowrap",
                }}
                onPointerDown={e => { e.currentTarget.style.opacity = "0.85"; }}
                onPointerUp={e => { e.currentTarget.style.opacity = "1"; }}
                onPointerLeave={e => { e.currentTarget.style.opacity = "1"; }}
              >
                {revealLabels[stepsRevealed] ?? "Show next →"}
              </button>
            </div>
          )
        ) : (
          /* ── COMPLETE: show utility row + End Lesson ── */
          <>
            <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
              <button
                onClick={handleFlag}
                aria-label={flagState === "flagged" ? "Remove flag" : "Flag lesson"}
                aria-pressed={flagState === "flagged"}
                style={{
                  flexShrink: 0, padding: "10px", minWidth: "48px", minHeight: "48px",
                  borderRadius: "12px",
                  border: `1px solid ${flagState === "flagged" ? "rgba(239,68,68,0.35)" : "hsl(var(--border))"}`,
                  backgroundColor: flagState === "flagged" ? "rgba(239,68,68,0.1)" : "hsl(var(--card))",
                  color: flagState === "flagged" ? "#F87171" : "hsl(var(--muted-foreground))",
                  fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s", WebkitTapHighlightColor: "transparent",
                }}
              >🚩</button>

              <button
                onClick={toggleSave}
                aria-label={saved ? "Remove from saved" : "Save lesson"}
                style={{
                  flexShrink: 0, padding: "10px", minWidth: "48px", minHeight: "48px",
                  borderRadius: "12px",
                  border: `1px solid ${saved ? "#2ECC71" : "hsl(var(--border))"}`,
                  backgroundColor: saved ? "rgba(46,204,113,0.12)" : "hsl(var(--card))",
                  color: saved ? "#2ECC71" : "hsl(var(--muted-foreground))",
                  fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s", WebkitTapHighlightColor: "transparent",
                }}
              >
                {saved ? <BookmarkFilledIcon /> : <BookmarkIcon />}
              </button>

              {isLoggedIn && (
                <button
                  onClick={() => !loggedSuccess && setLogSheetOpen(true)}
                  aria-label={loggedSuccess ? "Lesson logged" : "Log this lesson"}
                  disabled={loggedSuccess}
                  style={{
                    flex: 1, padding: "10px 14px", minHeight: "48px",
                    borderRadius: "12px",
                    border: loggedSuccess ? "1px solid #2ECC71" : "1px solid hsl(var(--border))",
                    backgroundColor: loggedSuccess ? "rgba(46,204,113,0.12)" : "hsl(var(--card))",
                    color: loggedSuccess ? "#2ECC71" : "hsl(var(--foreground))",
                    fontSize: "13px", fontWeight: 600,
                    cursor: loggedSuccess ? "default" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                    transition: "all 0.15s", WebkitTapHighlightColor: "transparent", whiteSpace: "nowrap",
                  }}
                >
                  {loggedSuccess ? "✓ Logged" : "Log lesson"}
                </button>
              )}

              <button
                onClick={handlePrint}
                aria-label="Print / Save as PDF"
                style={{
                  flexShrink: 0, padding: "10px", minWidth: "48px", minHeight: "48px",
                  borderRadius: "12px", border: "1px solid hsl(var(--border))",
                  backgroundColor: "hsl(var(--card))",
                  color: "hsl(var(--muted-foreground))",
                  fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s", WebkitTapHighlightColor: "transparent",
                }}
              >🖨️</button>
            </div>

            {/* End Lesson — the big amber CTA */}
            <button
              onClick={onEndLesson}
              aria-label="End this lesson and go to the Break Room"
              style={{
                width: "100%", padding: "15px 16px", minHeight: "54px",
                borderRadius: "14px",
                border: "2px solid rgba(245,158,11,0.6)",
                background: "linear-gradient(145deg, rgba(245,158,11,0.18) 0%, rgba(245,158,11,0.08) 100%)",
                color: "#f59e0b", fontSize: "16px", fontWeight: 900,
                cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                WebkitTapHighlightColor: "transparent",
                fontFamily: "var(--font-display)",
                letterSpacing: "-0.01em",
                transition: "all 0.15s",
                position: "relative", overflow: "hidden",
              }}
              onPointerDown={e => { e.currentTarget.style.transform = "scale(0.99)"; e.currentTarget.style.borderColor = "rgba(245,158,11,0.9)"; }}
              onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "rgba(245,158,11,0.6)"; }}
              onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "rgba(245,158,11,0.6)"; }}
            >
              🏁 End Lesson
            </button>

            {onRegenerateCalmer && source === "browse" && (
              <button
                onClick={onRegenerateCalmer}
                disabled={nextLoading}
                style={{
                  width: "100%", marginTop: "6px", padding: "9px 16px", minHeight: "48px",
                  borderRadius: "10px", border: "1px solid hsl(var(--border))",
                  backgroundColor: "transparent", color: "hsl(var(--muted-foreground))",
                  fontSize: "14px", fontWeight: 600,
                  cursor: nextLoading ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                  opacity: nextLoading ? 0.5 : 0.75, transition: "all 0.15s",
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                😌 Regenerate with calmer tone
              </button>
            )}
          </>
        )}
      </div>

      {logSheetOpen && (
        <LogLessonSheet
          lesson={lesson}
          onClose={() => setLogSheetOpen(false)}
          onSuccess={() => {
            setLogSheetOpen(false);
            setLoggedSuccess(true);
            fetchLessonRating(lessonSlug(lesson)).then(setRating).catch(() => {});
          }}
        />
      )}
    </div>
  );
}
