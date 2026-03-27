import { useState, useEffect, useCallback } from "react";

interface FunFact {
  id: number;
  factText: string;
  category: string;
  difficulty: string;
  setNumber: number;
  approved: boolean;
  createdAt: string;
}

type Category = "all" | "science" | "biology" | "space" | "human_body" | "random";

const CATEGORY_LABELS: Record<Category, string> = {
  all: "All",
  science: "Science",
  biology: "Biology",
  space: "Space",
  human_body: "Human Body",
  random: "Random",
};

const CATEGORY_COLORS: Record<Category, { bg: string; text: string; border: string }> = {
  all: { bg: "hsl(var(--primary) / 0.12)", text: "hsl(var(--primary))", border: "hsl(var(--primary) / 0.4)" },
  science: { bg: "hsl(217 80% 60% / 0.15)", text: "hsl(217 80% 65%)", border: "hsl(217 80% 60% / 0.4)" },
  biology: { bg: "hsl(142 60% 45% / 0.15)", text: "hsl(142 60% 50%)", border: "hsl(142 60% 45% / 0.4)" },
  space: { bg: "hsl(270 60% 60% / 0.15)", text: "hsl(270 60% 65%)", border: "hsl(270 60% 60% / 0.4)" },
  human_body: { bg: "hsl(20 80% 55% / 0.15)", text: "hsl(20 80% 60%)", border: "hsl(20 80% 55% / 0.4)" },
  random: { bg: "hsl(330 60% 60% / 0.15)", text: "hsl(330 60% 65%)", border: "hsl(330 60% 60% / 0.4)" },
};


const DIFFICULTY_COLORS: Record<string, { bg: string; text: string }> = {
  easy: { bg: "hsl(142 60% 45% / 0.15)", text: "hsl(142 60% 50%)" },
  medium: { bg: "hsl(40 80% 55% / 0.15)", text: "hsl(40 80% 60%)" },
  hard: { bg: "hsl(0 70% 55% / 0.15)", text: "hsl(0 70% 60%)" },
};

function getApiBase(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

export default function FunFacts() {
  const [facts, setFacts] = useState<FunFact[]>([]);
  const [filtered, setFiltered] = useState<FunFact[]>([]);
  const [category, setCategory] = useState<Category>("all");
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shuffled, setShuffled] = useState(false);

  useEffect(() => {
    const fetchFacts = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${getApiBase()}/api/fun-facts`);
        if (!res.ok) throw new Error("Failed to fetch");
        const data: FunFact[] = await res.json();
        setFacts(data);
        setFiltered(data);
      } catch {
        setError("Could not load facts. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchFacts();
  }, []);

  useEffect(() => {
    let pool = category === "all" ? facts : facts.filter(f => f.category === category);
    if (shuffled) {
      pool = [...pool].sort(() => Math.random() - 0.5);
    }
    setFiltered(pool);
    setIndex(0);
  }, [category, facts, shuffled]);

  const currentFact = filtered[index] ?? null;
  const total = filtered.length;

  const handlePrev = useCallback(() => {
    setIndex(i => (i > 0 ? i - 1 : total - 1));
  }, [total]);

  const handleNext = useCallback(() => {
    setIndex(i => (i < total - 1 ? i + 1 : 0));
  }, [total]);

  const handleShuffle = useCallback(() => {
    setShuffled(s => !s);
  }, []);

  const catColor = CATEGORY_COLORS[category] ?? CATEGORY_COLORS.all;
  const factCatColor = currentFact ? (CATEGORY_COLORS[currentFact.category as Category] ?? CATEGORY_COLORS.random) : CATEGORY_COLORS.all;
  const diffColor = currentFact ? (DIFFICULTY_COLORS[currentFact.difficulty] ?? DIFFICULTY_COLORS.easy) : DIFFICULTY_COLORS.easy;

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: "100%",
      backgroundColor: "hsl(var(--background))",
      color: "hsl(var(--foreground))",
    }}>
      <div style={{
        padding: "16px 16px 8px",
        borderBottom: "1px solid hsl(var(--border))",
        backgroundColor: "hsl(var(--card))",
        flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true"><circle cx="13" cy="11" r="7" stroke="hsl(var(--primary))" strokeWidth="2"/><path d="M10 18 L16 18" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round"/><path d="M11 21 L15 21" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round"/></svg>
          <div>
            <h1 style={{
              fontFamily: "var(--font-display)",
              fontSize: "22px",
              fontWeight: 800,
              margin: 0,
              letterSpacing: "-0.02em",
              color: "hsl(var(--foreground))",
            }}>
              Fun Facts
            </h1>
            <p style={{ margin: 0, fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
              {total > 0 ? `${total} classroom-ready facts` : "Loading facts..."}
            </p>
          </div>
        </div>

        <div style={{
          display: "flex",
          gap: "6px",
          overflowX: "auto",
          paddingBottom: "4px",
          scrollbarWidth: "none",
        }}>
          {(Object.keys(CATEGORY_LABELS) as Category[]).map(cat => {
            const active = cat === category;
            const col = CATEGORY_COLORS[cat];
            return (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                style={{
                  flexShrink: 0,
                  padding: "5px 12px",
                  borderRadius: "20px",
                  border: active ? `1.5px solid ${col.border}` : "1.5px solid hsl(var(--border))",
                  background: active ? col.bg : "hsl(var(--muted) / 0.4)",
                  color: active ? col.text : "hsl(var(--muted-foreground))",
                  fontSize: "13px",
                  fontWeight: active ? 700 : 400,
                  cursor: "pointer",
                  WebkitTapHighlightColor: "transparent",
                  transition: "all 0.15s",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        gap: "16px",
        overflowY: "auto",
      }}>
        {loading ? (
          <div style={{ textAlign: "center", color: "hsl(var(--muted-foreground))" }}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>⏳</div>
            <p style={{ margin: 0, fontSize: "14px" }}>Loading facts...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ marginBottom: "12px", display: "flex", justifyContent: "center" }}>
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="18" stroke="hsl(var(--muted-foreground))" strokeWidth="2" opacity="0.4"/><path d="M13 16 Q20 12 27 16" stroke="hsl(var(--muted-foreground))" strokeWidth="2" opacity="0.4" fill="none"/><circle cx="14" cy="22" r="2" fill="hsl(var(--muted-foreground))" opacity="0.4"/><circle cx="26" cy="22" r="2" fill="hsl(var(--muted-foreground))" opacity="0.4"/></svg>
            </div>
            <p style={{ margin: 0, fontSize: "14px", color: "hsl(var(--muted-foreground))" }}>{error}</p>
          </div>
        ) : total === 0 ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ marginBottom: "12px", display: "flex", justifyContent: "center" }}>
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="18" stroke="hsl(var(--muted-foreground))" strokeWidth="2" opacity="0.4"/><path d="M14 25 Q20 29 26 25" stroke="hsl(var(--muted-foreground))" strokeWidth="2" opacity="0.4" fill="none"/><circle cx="14" cy="17" r="2" fill="hsl(var(--muted-foreground))" opacity="0.4"/><circle cx="26" cy="17" r="2" fill="hsl(var(--muted-foreground))" opacity="0.4"/></svg>
            </div>
            <p style={{ margin: 0, fontSize: "14px", color: "hsl(var(--muted-foreground))" }}>No facts in this category yet.</p>
          </div>
        ) : currentFact && (
          <>
            <div style={{ width: "100%", textAlign: "center", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
              {index + 1} of {total}
            </div>

            <div style={{
              width: "100%",
              maxWidth: "420px",
              background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
              border: `1.5px solid ${factCatColor.border}`,
              borderRadius: "20px",
              padding: "24px 20px",
              boxShadow: `0 0 0 4px ${factCatColor.bg}, 0 8px 32px hsl(0 0% 0% / 0.2)`,
              position: "relative",
              overflow: "hidden",
            }}>
              <div style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "3px",
                background: `linear-gradient(90deg, ${factCatColor.text}, ${factCatColor.text}44)`,
              }} />

              <div style={{
                textAlign: "center",
                marginBottom: "16px",
              }} />

              <p style={{
                fontFamily: "var(--font-display)",
                fontSize: "20px",
                fontWeight: 700,
                lineHeight: 1.4,
                textAlign: "center",
                margin: "0 0 20px",
                color: "hsl(var(--foreground))",
                letterSpacing: "-0.01em",
              }}>
                {currentFact.factText}
              </p>

              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                flexWrap: "wrap",
              }}>
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 10px",
                  borderRadius: "20px",
                  backgroundColor: factCatColor.bg,
                  color: factCatColor.text,
                  fontSize: "13px",
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  border: `1px solid ${factCatColor.border}`,
                }}>
                  {CATEGORY_LABELS[currentFact.category as Category] ?? currentFact.category}
                </span>
                <span style={{
                  display: "inline-block",
                  padding: "4px 10px",
                  borderRadius: "20px",
                  backgroundColor: diffColor.bg,
                  color: diffColor.text,
                  fontSize: "13px",
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  textTransform: "capitalize",
                }}>
                  {currentFact.difficulty}
                </span>
              </div>
            </div>

            <div style={{
              display: "flex",
              gap: "10px",
              alignItems: "center",
              width: "100%",
              maxWidth: "420px",
            }}>
              <button
                onClick={handlePrev}
                style={{
                  flex: 1,
                  padding: "13px 0",
                  borderRadius: "14px",
                  border: "1.5px solid hsl(var(--border))",
                  background: "hsl(var(--card))",
                  color: "hsl(var(--foreground))",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  WebkitTapHighlightColor: "transparent",
                  transition: "all 0.12s",
                }}
                onPointerDown={e => { e.currentTarget.style.transform = "scale(0.97)"; }}
                onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
                onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
              >
                ← Prev
              </button>

              <button
                onClick={handleShuffle}
                title={shuffled ? "Turn off shuffle" : "Shuffle facts"}
                style={{
                  width: "50px",
                  height: "50px",
                  borderRadius: "14px",
                  border: shuffled ? `1.5px solid ${catColor.border}` : "1.5px solid hsl(var(--border))",
                  background: shuffled ? catColor.bg : "hsl(var(--card))",
                  color: shuffled ? catColor.text : "hsl(var(--muted-foreground))",
                  fontSize: "20px",
                  cursor: "pointer",
                  WebkitTapHighlightColor: "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  transition: "all 0.12s",
                }}
                onPointerDown={e => { e.currentTarget.style.transform = "scale(0.97)"; }}
                onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
                onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M2 4 H12 L16 9 L12 14 H2 L6 9 Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round"/></svg>
              </button>

              <button
                onClick={handleNext}
                style={{
                  flex: 1,
                  padding: "13px 0",
                  borderRadius: "14px",
                  border: "1.5px solid hsl(var(--primary) / 0.4)",
                  background: "hsl(var(--primary) / 0.1)",
                  color: "hsl(var(--primary))",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  WebkitTapHighlightColor: "transparent",
                  transition: "all 0.12s",
                }}
                onPointerDown={e => { e.currentTarget.style.transform = "scale(0.97)"; }}
                onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
                onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
              >
                Next →
              </button>
            </div>

            <p style={{
              margin: 0,
              fontSize: "13px",
              color: "hsl(var(--muted-foreground))",
              opacity: 0.6,
              textAlign: "center",
            }}>
              Set {currentFact.setNumber} · Fact #{currentFact.id}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
