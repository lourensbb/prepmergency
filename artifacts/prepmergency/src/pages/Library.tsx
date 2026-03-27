import { useState } from "react";
import { useGetLessons, useSubmitLesson, useGetLessonCategories } from "@workspace/api-client-react";
import type { LessonPlan, LessonRecord } from "@workspace/api-client-react";
import { categoryStyle } from "@/components/LessonCard";
import { useAuth } from "@/contexts/AuthContext";
import { getSession } from "@/lib/auth";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const DEFAULT_CATEGORIES = ["Debate", "Storytelling", "Logic", "Life Skills", "Drawing", "Group Game"];

interface LibraryProps {
  onLessonSelect: (lesson: LessonPlan, dbSource: "ai" | "community") => void;
}

function CategoryChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  const style = categoryStyle(label);
  return (
    <button
      onClick={onClick}
      style={{
        padding: "7px 14px",
        borderRadius: "20px",
        border: selected ? `2px solid ${style.text}` : "1px solid hsl(var(--border))",
        backgroundColor: selected ? style.bg : "hsl(var(--card))",
        color: selected ? style.text : "hsl(var(--muted-foreground))",
        cursor: "pointer",
        fontSize: "13px",
        fontWeight: selected ? 700 : 500,
        whiteSpace: "nowrap",
        transition: "all 0.15s",
        WebkitTapHighlightColor: "transparent",
        flexShrink: 0,
      }}
    >
      {label}
    </button>
  );
}

function SourceBadge({ source }: { source: "ai" | "community" }) {
  return (
    <span
      style={{
        fontSize: "13px",
        fontWeight: 700,
        padding: "2px 7px",
        borderRadius: "6px",
        backgroundColor: source === "ai" ? "rgba(59,130,246,0.15)" : "rgba(16,185,129,0.15)",
        color: source === "ai" ? "#93C5FD" : "#6EE7B7",
        letterSpacing: "0.05em",
        textTransform: "uppercase",
      }}
    >
      {source === "ai" ? "AI" : "Community"}
    </span>
  );
}

function LessonListItem({
  record,
  onClick,
}: {
  record: LessonRecord;
  onClick: () => void;
}) {
  const catStyle = categoryStyle(record.category);

  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        textAlign: "left",
        background: "hsl(var(--card))",
        border: "1px solid hsl(var(--border))",
        borderRadius: "12px",
        padding: "14px 16px",
        cursor: "pointer",
        WebkitTapHighlightColor: "transparent",
        transition: "all 0.15s",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
        <span
          style={{
            fontSize: "13px",
            fontWeight: 700,
            padding: "3px 8px",
            borderRadius: "6px",
            backgroundColor: catStyle.bg,
            color: catStyle.text,
          }}
        >
          {record.category}
        </span>
        <SourceBadge source={record.source} />
        {record.timeAvailable && (
          <span
            style={{
              fontSize: "13px",
              fontWeight: 600,
              padding: "3px 8px",
              borderRadius: "6px",
              backgroundColor: "hsl(var(--muted))",
              color: "hsl(var(--muted-foreground))",
            }}
          >
            {record.timeAvailable} min
          </span>
        )}
      </div>
      <p
        style={{
          margin: 0,
          fontSize: "15px",
          fontWeight: 700,
          color: "hsl(var(--foreground))",
          lineHeight: 1.3,
        }}
      >
        {record.title}
      </p>
    </button>
  );
}

function SubmitForm({ onClose, categories }: { onClose: () => void; categories: string[] }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("Debate");
  const [timeAvailable, setTimeAvailable] = useState<"10" | "20" | "30" | "45">("30");
  const [classSize, setClassSize] = useState<"small" | "medium" | "large">("medium");
  const [instructions, setInstructions] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submitMutation = useSubmitLesson({
    mutation: {
      onSuccess: () => {
        setSubmitted(true);
        setTimeout(onClose, 1800);
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !instructions.trim()) return;
    submitMutation.mutate({
      data: { title: title.trim(), category, timeAvailable, classSize, instructions: instructions.trim() },
    });
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    borderRadius: "10px",
    border: "1px solid hsl(var(--border))",
    backgroundColor: "hsl(var(--background))",
    color: "hsl(var(--foreground))",
    fontSize: "15px",
    outline: "none",
    fontFamily: "inherit",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "13px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "hsl(var(--muted-foreground))",
    marginBottom: "8px",
  };

  if (submitted) {
    return (
      <div style={{ padding: "40px 20px", textAlign: "center" }}>
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 700, margin: "0 0 8px" }}>
          Lesson submitted!
        </h3>
        <p style={{ color: "hsl(var(--muted-foreground))", margin: 0 }}>
          Your lesson is now in the library.
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: "0 20px 32px", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "20px", marginBottom: "24px" }}>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 700, margin: 0 }}>
          Submit a lesson
        </h2>
        <button
          onClick={onClose}
          style={{ background: "none", border: "none", color: "hsl(var(--muted-foreground))", cursor: "pointer", fontSize: "22px", padding: "4px" }}
          aria-label="Close"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div>
          <label style={labelStyle}>Title</label>
          <input
            style={inputStyle}
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Short catchy activity name"
            maxLength={200}
            required
          />
        </div>

        <div>
          <label style={labelStyle}>Category</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {categories.map(cat => {
              const s = categoryStyle(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "10px",
                    border: category === cat ? `2px solid ${s.text}` : "1px solid hsl(var(--border))",
                    backgroundColor: category === cat ? s.bg : "hsl(var(--card))",
                    color: category === cat ? s.text : "hsl(var(--muted-foreground))",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 600,
                    WebkitTapHighlightColor: "transparent",
                    transition: "all 0.15s",
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px" }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Duration</label>
            <select
              style={{ ...inputStyle, cursor: "pointer" }}
              value={timeAvailable}
              onChange={e => setTimeAvailable(e.target.value as "10" | "20" | "30" | "45")}
            >
              <option value="10">10 min</option>
              <option value="20">20 min</option>
              <option value="30">30 min</option>
              <option value="45">45 min</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Class size</label>
            <select
              style={{ ...inputStyle, cursor: "pointer" }}
              value={classSize}
              onChange={e => setClassSize(e.target.value as "small" | "medium" | "large")}
            >
              <option value="small">Small (&lt;15)</option>
              <option value="medium">Medium (15–30)</option>
              <option value="large">Large (30+)</option>
            </select>
          </div>
        </div>

        <div>
          <label style={labelStyle}>Instructions</label>
          <textarea
            style={{ ...inputStyle, minHeight: "140px", resize: "vertical" }}
            value={instructions}
            onChange={e => setInstructions(e.target.value)}
            placeholder={"Step-by-step instructions for running the activity.\nOne step per line."}
            maxLength={5000}
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitMutation.isPending || !title.trim() || !instructions.trim()}
          style={{
            width: "100%",
            padding: "16px 24px",
            borderRadius: "12px",
            border: "none",
            backgroundColor: submitMutation.isPending || !title.trim() || !instructions.trim()
              ? "hsl(var(--muted))"
              : "hsl(var(--primary))",
            color: submitMutation.isPending || !title.trim() || !instructions.trim()
              ? "hsl(var(--muted-foreground))"
              : "#fff",
            fontSize: "16px",
            fontWeight: 700,
            fontFamily: "var(--font-display)",
            cursor: submitMutation.isPending || !title.trim() || !instructions.trim() ? "not-allowed" : "pointer",
            transition: "all 0.15s",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          {submitMutation.isPending ? "Submitting..." : "Submit to library"}
        </button>

        {submitMutation.isError && (
          <p style={{ textAlign: "center", color: "#F87171", fontSize: "13px", margin: 0 }}>
            Failed to submit. Please try again.
          </p>
        )}
      </form>
    </div>
  );
}

type LibraryView = "list" | "submit";

export default function Library({ onLessonSelect }: LibraryProps) {
  const [view, setView] = useState<LibraryView>("list");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSource, setSelectedSource] = useState<"all" | "ai" | "community">("all");
  const { user } = useAuth();
  const [myLessons, setMyLessons] = useState(false);
  const [sheetsState, setSheetsState] = useState<"idle" | "loading" | "done" | "error">("idle");

  const { data: categoriesData } = useGetLessonCategories();
  const categories = categoriesData?.categories ?? DEFAULT_CATEGORIES;

  const { data, isLoading, isError, refetch } = useGetLessons({
    category: selectedCategory ?? undefined,
    source: selectedSource !== "all" ? (selectedSource as "ai" | "community") : undefined,
    mine: myLessons && !!user ? true : undefined,
  });

  const handleLessonClick = (record: LessonRecord) => {
    onLessonSelect(record.fullLessonJson as LessonPlan, record.source as "ai" | "community");
  };

  const exportToCSV = () => {
    if (!lessons.length) return;
    const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers = ["Title", "Category", "Time (min)", "Class Size", "Source", "AI Instructions"];
    const rows = lessons.map((r: LessonRecord) => {
      const plan = r.fullLessonJson as LessonPlan | null;
      return [
        escape(r.title),
        escape(r.category),
        escape(r.timeAvailable),
        escape(r.classSize),
        escape(r.source),
        escape(plan?.teacherInstructions?.join(" | ") ?? ""),
      ].join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "prepmergency-lessons.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToGoogleSheets = async () => {
    if (sheetsState === "loading") return;
    setSheetsState("loading");
    try {
      const session = getSession();
      const res = await fetch(`${API_BASE}/api/export/google-sheets`, {
        method: "POST",
        headers: session ? { Authorization: `Bearer ${session.token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setSheetsState("done");
        window.open(data.url, "_blank", "noopener");
        setTimeout(() => setSheetsState("idle"), 5000);
      } else {
        setSheetsState("error");
        setTimeout(() => setSheetsState("idle"), 4000);
      }
    } catch {
      setSheetsState("error");
      setTimeout(() => setSheetsState("idle"), 4000);
    }
  };

  if (view === "submit") {
    return (
      <SubmitForm
        categories={categories}
        onClose={() => {
          setView("list");
          refetch();
        }}
      />
    );
  }

  const lessons = data?.lessons ?? [];

  return (
    <div style={{ padding: "20px 20px 32px", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "22px",
            fontWeight: 700,
            margin: 0,
            color: "hsl(var(--foreground))",
          }}
        >
          Lesson Library
        </h2>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexShrink: 0 }}>
        <button
          onClick={() => setView("submit")}
          style={{
            padding: "8px 14px",
            borderRadius: "10px",
            border: "1px solid hsl(var(--border))",
            backgroundColor: "hsl(var(--card))",
            color: "hsl(var(--foreground))",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            WebkitTapHighlightColor: "transparent",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            flexShrink: 0,
          }}
        >
          <span>+</span> Submit
        </button>
        {lessons.length > 0 && (
          <button
            onClick={exportToCSV}
            title="Export lessons as CSV"
            style={{
              height: "36px",
              padding: "0 12px",
              borderRadius: "10px",
              border: "1px solid hsl(var(--border))",
              backgroundColor: "hsl(211 50% 14%)",
              color: "hsl(var(--muted-foreground))",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
              display: "flex",
              alignItems: "center",
              gap: "5px",
              flexShrink: 0,
            }}
          >
            CSV
          </button>
        )}
        {user && (
          <button
            onClick={exportToGoogleSheets}
            disabled={sheetsState === "loading"}
            title={
              sheetsState === "done"
                ? "Sheet opened!"
                : sheetsState === "error"
                ? "Export failed — try again"
                : "Export your lessons to Google Sheets"
            }
            style={{
              height: "36px",
              padding: "0 12px",
              borderRadius: "10px",
              border: `1px solid ${sheetsState === "error" ? "hsl(var(--destructive)/0.4)" : sheetsState === "done" ? "#22c55e40" : "hsl(34 100% 50% / 0.4)"}`,
              backgroundColor: sheetsState === "done" ? "hsl(142 70% 14%)" : sheetsState === "error" ? "hsl(var(--destructive)/0.1)" : "hsl(34 100% 12%)",
              color: sheetsState === "done" ? "#22c55e" : sheetsState === "error" ? "hsl(var(--destructive))" : "hsl(34 100% 70%)",
              fontSize: "13px",
              fontWeight: 600,
              cursor: sheetsState === "loading" ? "default" : "pointer",
              WebkitTapHighlightColor: "transparent",
              display: "flex",
              alignItems: "center",
              gap: "5px",
              flexShrink: 0,
              transition: "all 0.15s",
            }}
          >
            {sheetsState === "loading" ? (
              <>Exporting…</>
            ) : sheetsState === "done" ? (
              <>Opened!</>
            ) : sheetsState === "error" ? (
              <>Failed</>
            ) : (
              <>Sheets</>
            )}
          </button>
        )}
        </div>
      </div>
      <p
        style={{
          color: "hsl(var(--muted-foreground))",
          fontSize: "13px",
          margin: "0 0 20px",
          lineHeight: 1.5,
        }}
      >
        Browse all generated and community lessons.
      </p>

      <div
        style={{
          display: "flex",
          gap: "8px",
          overflowX: "auto",
          paddingBottom: "4px",
          marginBottom: "12px",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
        }}
      >
        <CategoryChip
          label="All"
          selected={selectedCategory === null}
          onClick={() => setSelectedCategory(null)}
        />
        {categories.map(cat => (
          <CategoryChip
            key={cat}
            label={cat}
            selected={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
          />
        ))}
      </div>

      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {(["all", "ai", "community"] as const).map(src => (
          <button
            key={src}
            onClick={() => setSelectedSource(src)}
            style={{
              padding: "6px 12px",
              borderRadius: "8px",
              border: selectedSource === src ? "2px solid hsl(var(--primary))" : "1px solid hsl(var(--border))",
              backgroundColor: selectedSource === src ? "hsl(var(--primary) / 0.12)" : "hsl(var(--card))",
              color: selectedSource === src ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600,
              WebkitTapHighlightColor: "transparent",
              transition: "all 0.15s",
            }}
          >
            {src === "all" ? "All sources" : src === "ai" ? "AI-generated" : "Community"}
          </button>
        ))}
        {user && (
          <button
            onClick={() => setMyLessons(!myLessons)}
            style={{
              padding: "6px 12px",
              borderRadius: "8px",
              border: myLessons ? "2px solid hsl(var(--primary))" : "1px solid hsl(var(--border))",
              backgroundColor: myLessons ? "hsl(var(--primary) / 0.12)" : "hsl(var(--card))",
              color: myLessons ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600,
              WebkitTapHighlightColor: "transparent",
              transition: "all 0.15s",
            }}
          >
            My lessons
          </button>
        )}
      </div>

      {isLoading && (
        <div style={{ textAlign: "center", padding: "40px 0", color: "hsl(var(--muted-foreground))" }}>
          Loading lessons...
        </div>
      )}

      {isError && (
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <p style={{ color: "#F87171", marginBottom: "12px" }}>Failed to load lessons.</p>
          <button
            onClick={() => refetch()}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              border: "1px solid hsl(var(--border))",
              backgroundColor: "hsl(var(--card))",
              color: "hsl(var(--foreground))",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !isError && lessons.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px 0", color: "hsl(var(--muted-foreground))" }}>
          <p style={{ margin: "0 0 12px", color: "hsl(var(--muted-foreground))", opacity: 0.4 }}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect x="4" y="6" width="20" height="22" rx="3" stroke="currentColor" strokeWidth="2" />
              <rect x="8" y="6" width="20" height="22" rx="3" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="M9 12 L19 12 M9 16 L19 16 M9 20 L15 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </p>
          <p style={{ fontSize: "15px", fontWeight: 600, margin: "0 0 8px", color: "hsl(var(--foreground))" }}>
            No lessons yet
          </p>
          <p style={{ fontSize: "13px", margin: 0 }}>
            Generate a lesson or submit your own to get started.
          </p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {lessons.map(record => (
          <LessonListItem
            key={record.id}
            record={record}
            onClick={() => handleLessonClick(record)}
          />
        ))}
      </div>

      {lessons.length > 0 && (
        <p style={{ textAlign: "center", fontSize: "13px", color: "hsl(var(--muted-foreground))", marginTop: "20px" }}>
          {data?.total ?? lessons.length} lesson{(data?.total ?? lessons.length) !== 1 ? "s" : ""} in library
        </p>
      )}
    </div>
  );
}
