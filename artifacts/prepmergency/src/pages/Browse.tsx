import { useState, useEffect, useRef, useCallback } from "react";
import type { GenerateLessonBody, LessonPlan } from "@workspace/api-client-react";
import { searchLessons } from "@workspace/api-client-react";
import { OFFLINE_LIBRARY } from "../lib/offline-library";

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
  onGenerateRequest: (filters: FilterState) => void;
  onChaosMode: () => void;
}

const TIME_OPTIONS: { value: FilterState["timeAvailable"]; label: string; sub: string }[] = [
  { value: "10", label: "10", sub: "min" },
  { value: "20", label: "20", sub: "min" },
  { value: "30", label: "30", sub: "min" },
  { value: "45", label: "45", sub: "min" },
];

const SIZE_OPTIONS: { value: FilterState["classSize"]; label: string; sub: string; emoji: string }[] = [
  { value: "small",  label: "Small",  sub: "Under 15", emoji: "👤" },
  { value: "medium", label: "Medium", sub: "15–30",    emoji: "👥" },
  { value: "large",  label: "Large",  sub: "30+",      emoji: "🏫" },
];

const ENERGY_OPTIONS: { value: NonNullable<FilterState["classEnergy"]>; label: string; sub: string; emoji: string }[] = [
  { value: "calm",   label: "Calm",   sub: "Focused",  emoji: "😌" },
  { value: "normal", label: "Normal", sub: "Typical",  emoji: "⚖️" },
  { value: "high",   label: "High",   sub: "Restless", emoji: "⚡" },
];

const GRADE_OPTIONS: { value: string; label: string; sub: string; emoji: string }[] = [
  { value: "primary",   label: "Primary",   sub: "Ages 5–12",  emoji: "🌱" },
  { value: "middle",    label: "Middle",    sub: "Ages 11–14", emoji: "📚" },
  { value: "secondary", label: "Secondary", sub: "Ages 14–18", emoji: "🎓" },
];

const CATEGORY_OPTIONS = ["Debate", "Storytelling", "Logic", "Life Skills", "Drawing", "Group Game"] as const;

function FilterChip({
  label,
  sub,
  emoji,
  selected,
  onClick,
  wide,
}: {
  label: string;
  sub?: string;
  emoji?: string;
  selected: boolean;
  onClick: () => void;
  wide?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: wide ? "none" : 1,
        width: wide ? "100%" : undefined,
        padding: sub ? "12px 8px 10px" : "14px 8px",
        borderRadius: "14px",
        border: selected
          ? "1.5px solid hsl(var(--primary) / 0.7)"
          : "1.5px solid hsl(var(--border))",
        background: selected
          ? "linear-gradient(145deg, hsl(var(--primary) / 0.18) 0%, hsl(var(--primary) / 0.08) 100%)"
          : "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
        color: selected ? "hsl(var(--primary))" : "hsl(var(--foreground))",
        cursor: "pointer",
        transition: "all 0.15s",
        WebkitTapHighlightColor: "transparent",
        textAlign: "center",
        minHeight: "60px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "3px",
        boxShadow: selected
          ? "0 0 0 3px hsl(var(--primary) / 0.08), inset 0 1px 0 hsl(var(--primary) / 0.1)"
          : "inset 0 1px 0 hsl(var(--foreground) / 0.04)",
        transform: selected ? "translateY(-1px)" : "none",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {selected && (
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background: "linear-gradient(90deg, hsl(var(--primary) / 0.6), hsl(var(--primary)))",
          borderRadius: "14px 14px 0 0",
        }} />
      )}
      {emoji && (
        <span style={{ fontSize: "16px", lineHeight: 1, marginBottom: "2px" }}>{emoji}</span>
      )}
      <span style={{
        fontWeight: 700,
        fontSize: emoji ? "13px" : "15px",
        letterSpacing: "-0.01em",
        lineHeight: 1.2,
      }}>
        {label}
      </span>
      {sub && (
        <span style={{
          fontSize: "11px",
          opacity: selected ? 0.85 : 0.55,
          fontWeight: 500,
          letterSpacing: "0.01em",
        }}>
          {sub}
        </span>
      )}
    </button>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      marginBottom: "10px",
    }}>
      <p style={{
        fontSize: "11px",
        fontWeight: 700,
        color: "hsl(var(--muted-foreground))",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        margin: 0,
      }}>
        {children}
      </p>
      <div style={{ flex: 1, height: "1px", backgroundColor: "hsl(var(--border))", opacity: 0.5 }} />
    </div>
  );
}

function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const terms = query.trim().split(/\s+/).filter((t) => t.length > 0);
  if (terms.length === 0) return text;

  const pattern = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, i) =>
        pattern.test(part) ? (
          <mark
            key={i}
            style={{
              background: "hsl(var(--primary) / 0.25)",
              color: "hsl(var(--primary))",
              borderRadius: "3px",
              padding: "0 2px",
            }}
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

const CATEGORY_EMOJI: Record<string, string> = {
  Debate: "🗣️",
  Storytelling: "📖",
  Logic: "🧠",
  "Life Skills": "🌱",
  Drawing: "✏️",
  "Group Game": "🎮",
};

function LessonCard({
  lesson,
  query,
  onGenerateRequest,
}: {
  lesson: LessonPlan;
  query: string;
  onGenerateRequest: (filters: FilterState) => void;
}) {
  const emoji = CATEGORY_EMOJI[lesson.category] ?? "📋";

  return (
    <div
      style={{
        background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
        border: "1.5px solid hsl(var(--border))",
        borderRadius: "16px",
        padding: "16px",
        marginBottom: "12px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: "2px",
        background: "linear-gradient(90deg, hsl(var(--primary) / 0.4), hsl(var(--primary) / 0.1))",
      }} />
      <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
        <span style={{ fontSize: "24px", lineHeight: 1, flexShrink: 0, marginTop: "2px" }}>
          {emoji}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            fontFamily: "var(--font-display)",
            fontSize: "16px",
            fontWeight: 800,
            margin: "0 0 4px",
            color: "hsl(var(--foreground))",
            letterSpacing: "-0.01em",
            lineHeight: 1.3,
          }}>
            {highlightText(lesson.title, query)}
          </h3>
          <span style={{
            display: "inline-block",
            fontSize: "11px",
            fontWeight: 700,
            color: "hsl(var(--primary))",
            background: "hsl(var(--primary) / 0.1)",
            borderRadius: "6px",
            padding: "2px 8px",
            marginBottom: "8px",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}>
            {highlightText(lesson.category, query)}
          </span>
          <p style={{
            fontSize: "13px",
            color: "hsl(var(--muted-foreground))",
            margin: "0 0 12px",
            lineHeight: 1.5,
          }}>
            {lesson.learningOutcome}
          </p>
          <button
            onClick={() => onGenerateRequest({ timeAvailable: "30", classSize: "medium" })}
            style={{
              fontSize: "12px",
              fontWeight: 700,
              color: "hsl(var(--primary))",
              background: "hsl(var(--primary) / 0.1)",
              border: "1px solid hsl(var(--primary) / 0.3)",
              borderRadius: "8px",
              padding: "6px 14px",
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            Use this lesson
          </button>
        </div>
      </div>
    </div>
  );
}

function scoreLesson(lesson: LessonPlan, terms: string[]): number {
  let score = 0;
  const titleL = lesson.title.toLowerCase();
  const categoryL = lesson.category.toLowerCase();
  const outcomeL = lesson.learningOutcome.toLowerCase();
  const openingL = lesson.openingScript.toLowerCase();
  const whyL = lesson.whyItWorks.toLowerCase();
  const extensionL = lesson.extension.toLowerCase();

  for (const term of terms) {
    if (titleL.includes(term)) score += 10;
    if (categoryL.includes(term)) score += 8;
    if (outcomeL.includes(term)) score += 4;
    if (openingL.includes(term)) score += 2;
    if (whyL.includes(term)) score += 1;
    if (extensionL.includes(term)) score += 1;
  }
  return score;
}

function searchOfflineLibrary(
  query: string,
  category: string | null,
  time: FilterState["timeAvailable"] | null,
): LessonPlan[] {
  const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 0);

  let results = OFFLINE_LIBRARY;

  if (category) {
    results = results.filter(
      (l) => l.category.toLowerCase() === category.toLowerCase(),
    );
  }

  if (terms.length === 0) return results;

  return results
    .map((lesson) => ({ lesson, score: scoreLesson(lesson, terms) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ lesson }) => lesson);
}

export default function Browse({ onGenerateRequest, onChaosMode }: BrowseProps) {
  const [time, setTime] = useState<FilterState["timeAvailable"] | null>(null);
  const [size, setSize] = useState<FilterState["classSize"] | null>(null);
  const [energy, setEnergy] = useState<FilterState["classEnergy"]>("normal");
  const [gradeLevel, setGradeLevel] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<LessonPlan[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isOnline = useOnlineStatus();

  const canGenerate = !!time && !!size;

  const handleGenerate = () => {
    if (!canGenerate || !isOnline) return;
    onGenerateRequest({
      timeAvailable: time!,
      classSize: size!,
      classEnergy: energy,
      ...(gradeLevel ? { gradeLevel } : {}),
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const runSearch = useCallback(
    async (q: string, category: string | null) => {
      const hasQuery = q.trim().length > 0 || category !== null;
      if (!hasQuery) {
        setSearchResults([]);
        setIsSearchMode(false);
        return;
      }

      setIsSearchMode(true);
      setIsSearching(true);

      if (isOnline && q.trim().length > 0) {
        try {
          const response = await searchLessons({
            q: q.trim(),
            category: category ?? undefined,
            time: time ?? undefined,
          });
          if (response.results.length > 0) {
            setSearchResults(response.results);
            setIsSearching(false);
            return;
          }
        } catch {
          // fall through to offline search
        }
      }

      const offlineResults = searchOfflineLibrary(q, category, time);
      setSearchResults(offlineResults);
      setIsSearching(false);
    },
    [isOnline, time],
  );

  useEffect(() => {
    runSearch(debouncedQuery, searchCategory);
  }, [debouncedQuery, searchCategory, runSearch]);

  const clearSearch = () => {
    setSearchQuery("");
    setDebouncedQuery("");
    setSearchCategory(null);
    setSearchResults([]);
    setIsSearchMode(false);
    searchInputRef.current?.focus();
  };

  return (
    <div style={{ padding: "24px 20px 32px", maxWidth: "480px", margin: "0 auto" }}>

      <div style={{ marginBottom: "20px", position: "relative" }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          background: "hsl(var(--card))",
          border: "1.5px solid hsl(var(--border))",
          borderRadius: "16px",
          padding: "0 16px",
          height: "52px",
          transition: "border-color 0.15s",
        }}>
          <span style={{ fontSize: "18px", opacity: 0.5, flexShrink: 0 }}>🔍</span>
          <input
            ref={searchInputRef}
            type="search"
            placeholder="Search lessons…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search lessons"
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "hsl(var(--foreground))",
              fontSize: "15px",
              fontFamily: "var(--font-sans)",
              caretColor: "hsl(var(--primary))",
            }}
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              aria-label="Clear search"
              style={{
                background: "hsl(var(--muted))",
                border: "none",
                borderRadius: "50%",
                width: "24px",
                height: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                fontSize: "12px",
                color: "hsl(var(--muted-foreground))",
                flexShrink: 0,
                WebkitTapHighlightColor: "transparent",
              }}
            >
              ✕
            </button>
          )}
        </div>

        {isSearchMode && (
          <div style={{ display: "flex", gap: "6px", marginTop: "10px", flexWrap: "wrap" }}>
            <button
              onClick={() => setSearchCategory(null)}
              style={{
                fontSize: "11px",
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: "8px",
                border: "1px solid " + (searchCategory === null ? "hsl(var(--primary))" : "hsl(var(--border))"),
                background: searchCategory === null ? "hsl(var(--primary) / 0.15)" : "transparent",
                color: searchCategory === null ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              All
            </button>
            {CATEGORY_OPTIONS.map((cat) => (
              <button
                key={cat}
                onClick={() => setSearchCategory(cat === searchCategory ? null : cat)}
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  padding: "4px 10px",
                  borderRadius: "8px",
                  border: "1px solid " + (searchCategory === cat ? "hsl(var(--primary))" : "hsl(var(--border))"),
                  background: searchCategory === cat ? "hsl(var(--primary) / 0.15)" : "transparent",
                  color: searchCategory === cat ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                  cursor: "pointer",
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                {CATEGORY_EMOJI[cat]} {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {isSearchMode ? (
        <div>
          {isSearching ? (
            <div style={{
              textAlign: "center",
              padding: "40px 20px",
              color: "hsl(var(--muted-foreground))",
              fontSize: "14px",
            }}>
              Searching…
            </div>
          ) : searchResults.length === 0 ? (
            <div style={{
              textAlign: "center",
              padding: "40px 20px",
            }}>
              <p style={{
                fontSize: "32px",
                marginBottom: "12px",
                lineHeight: 1,
              }}>🔍</p>
              <p style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "18px",
                color: "hsl(var(--foreground))",
                margin: "0 0 8px",
              }}>
                No lessons found
              </p>
              <p style={{
                fontSize: "13px",
                color: "hsl(var(--muted-foreground))",
                margin: "0 0 20px",
                lineHeight: 1.5,
              }}>
                Try different keywords, or generate a new one.
              </p>
              <button
                onClick={() => {
                  clearSearch();
                  if (isOnline && time && size) {
                    onGenerateRequest({ timeAvailable: time, classSize: size, classEnergy: energy });
                  }
                }}
                style={{
                  padding: "10px 24px",
                  borderRadius: "12px",
                  border: "1px solid hsl(var(--primary) / 0.4)",
                  background: "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 700,
                  fontFamily: "var(--font-display)",
                  cursor: "pointer",
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                ⚡ Generate a lesson
              </button>
            </div>
          ) : (
            <div>
              <p style={{
                fontSize: "12px",
                color: "hsl(var(--muted-foreground))",
                marginBottom: "12px",
                fontWeight: 600,
              }}>
                {searchResults.length} lesson{searchResults.length !== 1 ? "s" : ""} found
                {!isOnline && " (offline library)"}
              </p>
              {searchResults.map((lesson, i) => (
                <LessonCard
                  key={`${lesson.title}-${i}`}
                  lesson={lesson}
                  query={debouncedQuery}
                  onGenerateRequest={onGenerateRequest}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {!isOnline && (
            <div
              role="status"
              aria-live="polite"
              style={{
                background: "linear-gradient(135deg, rgba(255,60,0,0.08) 0%, rgba(255,60,0,0.04) 100%)",
                border: "1px solid rgba(255, 60, 0, 0.3)",
                borderRadius: "16px",
                padding: "16px",
                marginBottom: "24px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                <span aria-hidden="true" style={{ fontSize: "16px" }}>📶</span>
                <span style={{ fontWeight: 700, fontSize: "14px", color: "hsl(var(--foreground))" }}>
                  No internet — AI needs a connection
                </span>
              </div>
              <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 12px", lineHeight: 1.5 }}>
                Use Chaos Mode for an instant lesson — no internet needed.
              </p>
              <button
                onClick={onChaosMode}
                aria-label="Launch Chaos Mode for an instant offline lesson"
                style={{
                  width: "100%",
                  padding: "0 20px",
                  height: "48px",
                  borderRadius: "12px",
                  border: "1px solid hsl(var(--primary) / 0.4)",
                  background: "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 700,
                  fontFamily: "var(--font-display)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  WebkitTapHighlightColor: "transparent",
                  boxShadow: "0 4px 16px hsl(var(--primary) / 0.3)",
                }}
              >
                <span aria-hidden="true">⚡</span>
                Chaos Mode — instant lesson
              </button>
            </div>
          )}

          <div style={{ marginBottom: "8px" }}>
            <h2 style={{
              fontFamily: "var(--font-display)",
              fontSize: "24px",
              fontWeight: 800,
              margin: "0 0 4px",
              color: "hsl(var(--foreground))",
              letterSpacing: "-0.02em",
            }}>
              Choose your situation
            </h2>
            <p style={{
              color: "hsl(var(--muted-foreground))",
              fontSize: "14px",
              margin: "0 0 28px",
              lineHeight: 1.5,
            }}>
              {isOnline
                ? "We'll generate the perfect activity for your class."
                : "Connect to the internet to use AI generation."}
            </p>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <SectionLabel>How long do you have?</SectionLabel>
            <div style={{ display: "flex", gap: "8px" }}>
              {TIME_OPTIONS.map(({ value, label, sub }) => (
                <FilterChip
                  key={value}
                  label={label}
                  sub={sub}
                  selected={time === value}
                  onClick={() => setTime(value)}
                />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <SectionLabel>Class size</SectionLabel>
            <div style={{ display: "flex", gap: "8px" }}>
              {SIZE_OPTIONS.map(({ value, label, sub, emoji }) => (
                <FilterChip
                  key={value}
                  label={label}
                  sub={sub}
                  emoji={emoji}
                  selected={size === value}
                  onClick={() => setSize(value)}
                />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <SectionLabel>Class energy</SectionLabel>
            <div style={{ display: "flex", gap: "8px" }}>
              {ENERGY_OPTIONS.map(({ value, label, sub, emoji }) => (
                <FilterChip
                  key={value}
                  label={label}
                  sub={sub}
                  emoji={emoji}
                  selected={energy === value}
                  onClick={() => setEnergy(value)}
                />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: "32px" }}>
            <SectionLabel>Grade level <span style={{ fontWeight: 400, textTransform: "none", fontSize: "10px", opacity: 0.7 }}>(optional)</span></SectionLabel>
            <div style={{ display: "flex", gap: "8px" }}>
              {GRADE_OPTIONS.map(({ value, label, sub, emoji }) => (
                <FilterChip
                  key={value}
                  label={label}
                  sub={sub}
                  emoji={emoji}
                  selected={gradeLevel === value}
                  onClick={() => setGradeLevel(gradeLevel === value ? null : value)}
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
              padding: "0 24px",
              height: "64px",
              borderRadius: "18px",
              border: canGenerate && isOnline
                ? "1px solid hsl(18 100% 68% / 0.4)"
                : "1px solid hsl(var(--border))",
              background: canGenerate && isOnline
                ? "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)"
                : "hsl(var(--muted))",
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
              boxShadow: canGenerate && isOnline
                ? "0 4px 24px hsl(var(--primary) / 0.35), inset 0 1px 0 hsl(22 100% 72% / 0.3)"
                : "none",
              WebkitTapHighlightColor: "transparent",
              opacity: !isOnline ? 0.5 : 1,
              letterSpacing: "-0.01em",
            }}
          >
            {!isOnline ? (
              <>
                <span aria-hidden="true" style={{ fontSize: "16px" }}>📵</span>
                AI needs internet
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
              opacity: 0.7,
            }}>
              Choose a time and class size to continue
            </p>
          )}
        </>
      )}
    </div>
  );
}
