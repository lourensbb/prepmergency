import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getSession } from "@/lib/auth";

function getApiBase() {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

interface McqQuestion {
  id: number;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation: string;
  difficulty: number;
  category: string;
  subcategory: string | null;
  cognitiveSkill: string;
  timeEstimateSecs: number;
  source: string;
}

interface AnswerRecord {
  questionId: number;
  selected: string;
  isCorrect: boolean;
  timeTakenMs: number;
  category: string;
}

type QuizMode = "quick" | "challenge";
type Difficulty = "any" | "easy" | "medium" | "hard";
type Screen = "start" | "loading" | "empty" | "question" | "end";
type SourceFilter = "all" | number;

const OPTION_KEYS = ["A", "B", "C", "D"] as const;

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  any: "Any level",
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const DIFFICULTY_DOT: Record<Difficulty, string> = {
  any: "●",
  easy: "●",
  medium: "●",
  hard: "●",
};

const DIFFICULTY_DOT_COLOR: Record<Difficulty, string> = {
  any: "hsl(var(--primary))",
  easy: "#22c55e",
  medium: "#f59e0b",
  hard: "#ef4444",
};

const DIFFICULTY_MAP: Record<Exclude<Difficulty, "any">, number> = {
  easy: 2,
  medium: 3,
  hard: 5,
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{
      fontSize: "13px",
      fontWeight: 700,
      letterSpacing: "0.1em",
      textTransform: "uppercase",
      color: "hsl(var(--muted-foreground))",
      margin: "0 0 10px",
    }}>
      {children}
    </p>
  );
}

function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div style={{ marginBottom: "6px" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "8px",
      }}>
        <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 600 }}>
          Question {current} of {total}
        </span>
        <span style={{ fontSize: "13px", color: "hsl(var(--primary))", fontWeight: 700 }}>
          {pct}%
        </span>
      </div>
      <div style={{
        height: "6px",
        borderRadius: "99px",
        backgroundColor: "hsl(var(--border))",
        overflow: "hidden",
      }}>
        <div style={{
          height: "100%",
          borderRadius: "99px",
          background: "linear-gradient(90deg, hsl(22 100% 62%), hsl(14 100% 54%))",
          width: `${pct}%`,
          transition: "width 0.3s ease",
        }} />
      </div>
    </div>
  );
}

function OptionButton({
  label,
  text,
  state,
  onClick,
}: {
  label: string;
  text: string;
  state: "idle" | "selected" | "correct" | "wrong" | "dimmed";
  onClick: () => void;
}) {
  const colors: Record<typeof state, { bg: string; border: string; labelBg: string; labelColor: string }> = {
    idle: {
      bg: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
      border: "1.5px solid hsl(var(--border))",
      labelBg: "hsl(var(--muted))",
      labelColor: "hsl(var(--foreground))",
    },
    selected: {
      bg: "linear-gradient(145deg, hsl(var(--primary) / 0.18) 0%, hsl(var(--primary) / 0.08) 100%)",
      border: "1.5px solid hsl(var(--primary) / 0.7)",
      labelBg: "hsl(var(--primary))",
      labelColor: "#fff",
    },
    correct: {
      bg: "linear-gradient(145deg, rgba(34,197,94,0.18) 0%, rgba(34,197,94,0.08) 100%)",
      border: "1.5px solid rgba(34,197,94,0.7)",
      labelBg: "#22c55e",
      labelColor: "#fff",
    },
    wrong: {
      bg: "linear-gradient(145deg, rgba(239,68,68,0.18) 0%, rgba(239,68,68,0.08) 100%)",
      border: "1.5px solid rgba(239,68,68,0.7)",
      labelBg: "#ef4444",
      labelColor: "#fff",
    },
    dimmed: {
      bg: "hsl(var(--card))",
      border: "1.5px solid hsl(var(--border) / 0.4)",
      labelBg: "hsl(var(--muted))",
      labelColor: "hsl(var(--muted-foreground))",
    },
  };

  const c = colors[state];
  const isDisabled = state !== "idle";

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
        padding: "14px 16px",
        borderRadius: "14px",
        border: c.border,
        background: c.bg,
        cursor: isDisabled ? "default" : "pointer",
        textAlign: "left",
        transition: "all 0.15s",
        WebkitTapHighlightColor: "transparent",
        opacity: state === "dimmed" ? 0.45 : 1,
      }}
    >
      <span style={{
        flexShrink: 0,
        width: "28px",
        height: "28px",
        borderRadius: "8px",
        backgroundColor: c.labelBg,
        color: c.labelColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "13px",
        fontWeight: 800,
        fontFamily: "var(--font-display)",
        letterSpacing: "0.01em",
        marginTop: "1px",
      }}>
        {label}
      </span>
      <span style={{
        fontSize: "15px",
        lineHeight: 1.45,
        color: state === "dimmed" ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))",
        fontWeight: state === "correct" || state === "wrong" || state === "selected" ? 600 : 400,
      }}>
        {text}
      </span>
    </button>
  );
}

interface QuizProps {
  onSignIn: () => void;
}

export default function Quiz({ onSignIn }: QuizProps) {
  const { session, user } = useAuth();

  const [quizTab, setQuizTab] = useState<"quiz" | "sources">("quiz");
  const [screen, setScreen] = useState<Screen>("start");
  const [mode, setMode] = useState<QuizMode>("quick");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("any");
  const [categories, setCategories] = useState<string[]>([]);
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [mySources, setMySources] = useState<{ id: number; title: string }[]>([]);

  const [questions, setQuestions] = useState<McqQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [finalStats, setFinalStats] = useState<{ xp: number; level: number; streak: number } | null>(null);

  const questionStartTime = useRef<number>(Date.now());

  useEffect(() => {
    fetch(`${getApiBase()}/api/mcq/categories`)
      .then((r) => r.ok ? r.json() : { categories: [] })
      .then((data) => setCategories(data.categories ?? []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!user || !session?.token) return;
    fetch(`${getApiBase()}/api/mcq/sources`, {
      headers: { Authorization: `Bearer ${session.token}` },
    })
      .then((r) => r.ok ? r.json() : { sources: [] })
      .then((data) => setMySources((data.sources ?? []).map((s: { id: number; title: string }) => ({ id: s.id, title: s.title }))))
      .catch(() => setMySources([]));
  }, [user, session?.token]);

  const startQuiz = async () => {
    setScreen("loading");
    setAnswers([]);
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setIsLocked(false);
    setFinalStats(null);

    const requiredCount = mode === "challenge" ? 15 : 10;

    try {
      const params = new URLSearchParams({ mode });
      if (selectedCategory) params.set("category", selectedCategory);
      if (difficulty !== "any") params.set("difficulty", String(DIFFICULTY_MAP[difficulty as Exclude<Difficulty, "any">]));
      if (sourceFilter !== "all") {
        params.set("sourceId", String(sourceFilter));
        params.set("limit", String(requiredCount));
      }

      const token = session?.token ?? getSession()?.token;
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${getApiBase()}/api/mcq/questions?${params}`, { headers });
      const data = await res.json();
      const qs: McqQuestion[] = data.questions ?? [];

      if (qs.length < requiredCount) {
        setScreen("empty");
        return;
      }

      setQuestions(qs);
      questionStartTime.current = Date.now();
      setScreen("question");
    } catch {
      setScreen("empty");
    }
  };

  const handleSelectAnswer = (key: string) => {
    if (isLocked) return;
    setSelectedAnswer(key);
    setIsLocked(true);

    const q = questions[currentIdx];
    const isCorrect = key === q.correctAnswer;
    const timeTakenMs = Date.now() - questionStartTime.current;

    const record: AnswerRecord = {
      questionId: q.id,
      selected: key,
      isCorrect,
      timeTakenMs,
      category: q.category,
    };

    setAnswers((prev) => [...prev, record]);

    const token = session?.token ?? getSession()?.token;
    fetch(`${getApiBase()}/api/mcq/attempts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        questionId: q.id,
        selectedAnswer: key,
        isCorrect,
        timeTakenMs,
      }),
    }).catch(() => {});
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      finishQuiz([...answers]);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedAnswer(null);
      setIsLocked(false);
      questionStartTime.current = Date.now();
    }
  };

  const finishQuiz = async (allAnswers: AnswerRecord[]) => {
    const correctCount = allAnswers.filter((a) => a.isCorrect).length;
    const total = allAnswers.length;
    const pct = total > 0 ? correctCount / total : 0;
    const xpEarned = correctCount * 10 + (pct >= 0.8 ? 20 : 0);

    const categoryMap: Record<string, { correct: number; total: number }> = {};
    for (const a of allAnswers) {
      if (!categoryMap[a.category]) categoryMap[a.category] = { correct: 0, total: 0 };
      categoryMap[a.category].total++;
      if (a.isCorrect) categoryMap[a.category].correct++;
    }
    const categoryResults = Object.entries(categoryMap).map(([category, { correct, total }]) => ({
      category, correct, total,
    }));

    setScreen("end");

    if (user && session?.token) {
      try {
        const res = await fetch(`${getApiBase()}/api/mcq/stats`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.token}`,
          },
          body: JSON.stringify({ xpEarned, categoryResults }),
        });
        if (res.ok) {
          const stats = await res.json();
          setFinalStats(stats);
        }
      } catch {}
    }
  };

  const resetToStart = () => {
    setScreen("start");
    setQuestions([]);
    setAnswers([]);
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setIsLocked(false);
    setFinalStats(null);
  };

  if (screen === "start") {
    return (
      <div>
        {/* Tab bar */}
        <div style={{
          display: "flex",
          borderBottom: "1px solid hsl(var(--border))",
          background: "hsl(var(--background))",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}>
          {(["quiz", "sources"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setQuizTab(tab)}
              style={{
                flex: 1,
                padding: "13px 0",
                border: "none",
                background: "none",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: quizTab === tab ? 700 : 500,
                color: quizTab === tab ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                borderBottom: quizTab === tab ? "2px solid hsl(var(--primary))" : "2px solid transparent",
                WebkitTapHighlightColor: "transparent",
                transition: "all 0.15s",
              }}
            >
              {tab === "quiz" ? "MCQ Quiz" : "My Sources"}
            </button>
          ))}
        </div>

        {quizTab === "quiz" ? (
          <StartScreen
            mode={mode}
            setMode={setMode}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            categories={categories}
            sourceFilter={sourceFilter}
            setSourceFilter={setSourceFilter}
            mySources={mySources}
            isLoggedIn={!!user}
            onStart={startQuiz}
          />
        ) : (
          <SourceManager
            session={session}
            onSignIn={onSignIn}
            isLoggedIn={!!user}
            onSourcesChanged={() => {
              if (!user || !session?.token) return;
              fetch(`${getApiBase()}/api/mcq/sources`, {
                headers: { Authorization: `Bearer ${session.token}` },
              })
                .then((r) => r.ok ? r.json() : { sources: [] })
                .then((data) => setMySources((data.sources ?? []).map((s: { id: number; title: string }) => ({ id: s.id, title: s.title }))))
                .catch(() => {});
            }}
          />
        )}
      </div>
    );
  }

  if (screen === "loading") {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "16px" }}>
        <div style={{ animation: "spin 1s linear infinite", display: "flex", justifyContent: "center" }}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M27 6 L14 27 H23 L21 42 L34 21 H25 Z" fill="hsl(var(--primary))"/></svg>
        </div>
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "15px" }}>Loading questions…</p>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (screen === "empty") {
    return (
      <div style={{ padding: "32px 24px", maxWidth: "480px", margin: "0 auto", textAlign: "center" }}>
        <div style={{ marginBottom: "20px", display: "flex", justifyContent: "center" }}>
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true"><rect x="8" y="14" width="40" height="32" rx="6" stroke="hsl(var(--muted-foreground))" strokeWidth="2" fill="none" opacity="0.4"/><path d="M8 22 L28 34 L48 22" stroke="hsl(var(--muted-foreground))" strokeWidth="2" opacity="0.4"/></svg>
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: 800, margin: "0 0 12px" }}>
          No questions yet
        </h2>
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "15px", lineHeight: 1.6, margin: "0 0 28px" }}>
          {selectedCategory
            ? `Not enough questions for "${selectedCategory}" with the selected settings. Try a different category or difficulty.`
            : `Not enough questions available for ${mode === "challenge" ? "a 15-question Challenge" : "a 10-question Quick Quiz"} yet. Try relaxing the filters or come back soon.`}
        </p>
        <button
          onClick={resetToStart}
          style={{
            padding: "14px 28px",
            borderRadius: "14px",
            border: "none",
            background: "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
            color: "#fff",
            fontSize: "15px",
            fontWeight: 700,
            fontFamily: "var(--font-display)",
            cursor: "pointer",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          ← Back to settings
        </button>
      </div>
    );
  }

  if (screen === "question") {
    const q = questions[currentIdx];
    const optionTexts: Record<string, string> = {
      A: q.optionA,
      B: q.optionB,
      C: q.optionC,
      D: q.optionD,
    };
    const isCorrect = selectedAnswer === q.correctAnswer;

    return (
      <div style={{ padding: "20px 20px 40px", maxWidth: "480px", margin: "0 auto" }}>
        <ProgressBar current={currentIdx + 1} total={questions.length} />

        <div style={{
          marginTop: "20px",
          marginBottom: "20px",
          background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
          border: "1.5px solid hsl(var(--border))",
          borderRadius: "20px",
          padding: "20px",
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute",
            top: 0, left: 0, right: 0,
            height: "2px",
            background: "linear-gradient(90deg, hsl(var(--primary) / 0.6), hsl(var(--primary) / 0.1))",
          }} />
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <span style={{
              fontSize: "13px",
              fontWeight: 700,
              padding: "3px 10px",
              borderRadius: "8px",
              backgroundColor: "hsl(var(--primary) / 0.12)",
              color: "hsl(var(--primary))",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}>
              {q.category}
            </span>
            <span style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "hsl(var(--muted-foreground))",
              padding: "3px 8px",
              borderRadius: "8px",
              backgroundColor: "hsl(var(--muted))",
            }}>
              {"⭐".repeat(q.difficulty)}
            </span>
          </div>
          <p style={{
            fontFamily: "var(--font-display)",
            fontSize: "17px",
            fontWeight: 700,
            lineHeight: 1.45,
            margin: 0,
            color: "hsl(var(--foreground))",
          }}>
            {q.questionText}
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
          {OPTION_KEYS.map((key) => {
            let state: "idle" | "selected" | "correct" | "wrong" | "dimmed" = "idle";
            if (isLocked) {
              if (key === q.correctAnswer) state = "correct";
              else if (key === selectedAnswer) state = "wrong";
              else state = "dimmed";
            } else if (key === selectedAnswer) {
              state = "selected";
            }
            return (
              <OptionButton
                key={key}
                label={key}
                text={optionTexts[key]}
                state={state}
                onClick={() => handleSelectAnswer(key)}
              />
            );
          })}
        </div>

        {isLocked && (
          <div style={{
            borderRadius: "16px",
            border: isCorrect
              ? "1.5px solid rgba(34,197,94,0.4)"
              : "1.5px solid rgba(239,68,68,0.4)",
            background: isCorrect
              ? "linear-gradient(145deg, rgba(34,197,94,0.12) 0%, rgba(34,197,94,0.05) 100%)"
              : "linear-gradient(145deg, rgba(239,68,68,0.12) 0%, rgba(239,68,68,0.05) 100%)",
            padding: "16px 18px",
            marginBottom: "16px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <span style={{ fontSize: "20px", fontWeight: 800, color: isCorrect ? "#4ade80" : "#f87171" }}>{isCorrect ? "✓" : "✗"}</span>
              <span style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "15px",
                color: isCorrect ? "#4ade80" : "#f87171",
              }}>
                {isCorrect ? "Correct!" : `Wrong — answer was ${q.correctAnswer}`}
              </span>
            </div>
            <p style={{
              margin: 0,
              fontSize: "14px",
              lineHeight: 1.55,
              color: "hsl(var(--muted-foreground))",
            }}>
              {q.explanation}
            </p>
          </div>
        )}

        {isLocked && (
          <button
            onClick={handleNext}
            style={{
              width: "100%",
              padding: "16px 24px",
              borderRadius: "16px",
              border: "none",
              background: "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
              color: "#fff",
              fontSize: "16px",
              fontWeight: 700,
              fontFamily: "var(--font-display)",
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
              letterSpacing: "-0.01em",
              boxShadow: "0 4px 20px hsl(var(--primary) / 0.35)",
            }}
          >
            {currentIdx + 1 >= questions.length ? "Finish Quiz" : "Next Question →"}
          </button>
        )}
      </div>
    );
  }

  if (screen === "end") {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const total = answers.length;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const xpEarned = correctCount * 10 + (pct >= 80 ? 20 : 0);

    const categoryMap: Record<string, { correct: number; total: number }> = {};
    for (const a of answers) {
      if (!categoryMap[a.category]) categoryMap[a.category] = { correct: 0, total: 0 };
      categoryMap[a.category].total++;
      if (a.isCorrect) categoryMap[a.category].correct++;
    }
    const weakAreas = Object.entries(categoryMap)
      .filter(([, { correct, total }]) => total > 0 && correct / total < 0.5)
      .map(([cat]) => cat);

    const emoji = "";
    const message =
      pct >= 80 ? "Outstanding!" :
      pct >= 60 ? "Well done!" :
      pct >= 40 ? "Keep practising!" :
      "Better luck next time!";

    return (
      <div style={{ padding: "24px 20px 48px", maxWidth: "480px", margin: "0 auto" }}>
        <div style={{
          textAlign: "center",
          marginBottom: "28px",
          background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
          border: "1.5px solid hsl(var(--border))",
          borderRadius: "24px",
          padding: "32px 24px",
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute",
            top: 0, left: 0, right: 0,
            height: "3px",
            background: "linear-gradient(90deg, hsl(var(--primary)), hsl(22 100% 72%))",
          }} />
          <div style={{ fontSize: "56px", marginBottom: "12px" }}></div>
          <h2 style={{
            fontFamily: "var(--font-display)",
            fontSize: "24px",
            fontWeight: 800,
            margin: "0 0 6px",
            color: "hsl(var(--foreground))",
          }}>
            {message}
          </h2>
          <div style={{
            fontSize: "48px",
            fontFamily: "var(--font-display)",
            fontWeight: 900,
            color: "hsl(var(--primary))",
            lineHeight: 1.2,
            margin: "16px 0 4px",
          }}>
            {correctCount}/{total}
          </div>
          <p style={{ color: "hsl(var(--muted-foreground))", margin: "0 0 20px", fontSize: "15px" }}>
            {pct}% correct
          </p>

          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 20px",
            borderRadius: "12px",
            background: "hsl(var(--primary) / 0.12)",
            border: "1px solid hsl(var(--primary) / 0.3)",
          }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M10 2 L5 10 H9 L8 16 L13 8 H9 Z" fill="hsl(var(--primary))"/></svg>
            <span style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "18px",
              color: "hsl(var(--primary))",
            }}>
              +{xpEarned} XP
            </span>
          </div>

          {finalStats && (
            <div style={{ marginTop: "16px", display: "flex", gap: "12px", justifyContent: "center" }}>
              <div style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: "12px",
                background: "hsl(var(--muted))",
                textAlign: "center",
              }}>
                <div style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>Total XP</div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "20px", color: "hsl(var(--foreground))" }}>{finalStats.xp}</div>
              </div>
              <div style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: "12px",
                background: "hsl(var(--muted))",
                textAlign: "center",
              }}>
                <div style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>Level</div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "20px", color: "hsl(var(--foreground))" }}>{finalStats.level}</div>
              </div>
              <div style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: "12px",
                background: "hsl(var(--muted))",
                textAlign: "center",
              }}>
                <div style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>Streak</div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "20px", color: "hsl(var(--foreground))" }}>{finalStats.streak}</div>
              </div>
            </div>
          )}

          {!user && (
            <button
              onClick={onSignIn}
              style={{
                marginTop: "16px",
                width: "100%",
                padding: "12px",
                borderRadius: "12px",
                border: "1px solid hsl(var(--border))",
                background: "none",
                color: "hsl(var(--primary))",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              Sign in to save your progress
            </button>
          )}
        </div>

        {weakAreas.length > 0 && (
          <div style={{
            background: "linear-gradient(145deg, rgba(239,68,68,0.1) 0%, rgba(239,68,68,0.04) 100%)",
            border: "1.5px solid rgba(239,68,68,0.25)",
            borderRadius: "16px",
            padding: "16px 18px",
            marginBottom: "20px",
          }}>
            <p style={{ margin: "0 0 10px", fontWeight: 700, fontSize: "14px", color: "#f87171", display: "flex", alignItems: "center", gap: "6px" }}>
              Focus areas
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {weakAreas.map((cat) => (
                <span key={cat} style={{
                  padding: "5px 12px",
                  borderRadius: "8px",
                  background: "rgba(239,68,68,0.12)",
                  border: "1px solid rgba(239,68,68,0.3)",
                  color: "#f87171",
                  fontSize: "13px",
                  fontWeight: 600,
                }}>
                  {cat}
                </span>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <button
            onClick={startQuiz}
            style={{
              width: "100%",
              padding: "16px 24px",
              borderRadius: "16px",
              border: "none",
              background: "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
              color: "#fff",
              fontSize: "16px",
              fontWeight: 700,
              fontFamily: "var(--font-display)",
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
              boxShadow: "0 4px 20px hsl(var(--primary) / 0.35)",
            }}
          >
            Retry same settings
          </button>
          <button
            onClick={resetToStart}
            style={{
              width: "100%",
              padding: "14px 24px",
              borderRadius: "16px",
              border: "1.5px solid hsl(var(--border))",
              background: "hsl(var(--card))",
              color: "hsl(var(--foreground))",
              fontSize: "15px",
              fontWeight: 600,
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            ← Try different settings
          </button>
        </div>
      </div>
    );
  }

  return null;
}

interface StartScreenProps {
  mode: QuizMode;
  setMode: (m: QuizMode) => void;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  selectedCategory: string | null;
  setSelectedCategory: (c: string | null) => void;
  categories: string[];
  sourceFilter: SourceFilter;
  setSourceFilter: (s: SourceFilter) => void;
  mySources: { id: number; title: string }[];
  isLoggedIn: boolean;
  onStart: () => void;
}

function StartScreen({
  mode, setMode,
  difficulty, setDifficulty,
  selectedCategory, setSelectedCategory,
  categories,
  sourceFilter, setSourceFilter,
  mySources,
  isLoggedIn,
  onStart,
}: StartScreenProps) {
  return (
    <div style={{ padding: "24px 20px 48px", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{ marginBottom: "28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="12" stroke="hsl(var(--primary))" strokeWidth="1.5" opacity="0.4"/><circle cx="14" cy="14" r="7" stroke="hsl(var(--primary))" strokeWidth="1.5" opacity="0.6"/><circle cx="14" cy="14" r="3" fill="hsl(var(--primary))"/></svg>
          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: "22px",
            fontWeight: 800,
            margin: 0,
            letterSpacing: "-0.02em",
          }}>
            PrepMergency MCQ
          </h1>
        </div>
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "14px", margin: 0 }}>
          PrepMergency quiz engine — test your knowledge
        </p>
      </div>

      <div style={{ marginBottom: "24px" }}>
        <SectionLabel>Quiz mode</SectionLabel>
        <div style={{ display: "flex", gap: "10px" }}>
          {(["quick", "challenge"] as const).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  flex: 1,
                  padding: "16px 12px",
                  borderRadius: "16px",
                  border: active ? "1.5px solid hsl(var(--primary) / 0.7)" : "1.5px solid hsl(var(--border))",
                  background: active
                    ? "linear-gradient(145deg, hsl(var(--primary) / 0.18) 0%, hsl(var(--primary) / 0.08) 100%)"
                    : "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
                  cursor: "pointer",
                  textAlign: "center",
                  WebkitTapHighlightColor: "transparent",
                  transition: "all 0.15s",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {active && (
                  <div style={{
                    position: "absolute",
                    top: 0, left: 0, right: 0,
                    height: "2px",
                    background: "linear-gradient(90deg, hsl(var(--primary) / 0.6), hsl(var(--primary)))",
                    borderRadius: "14px 14px 0 0",
                  }} />
                )}
                <div style={{ fontSize: "24px", marginBottom: "6px", display: "flex", justifyContent: "center" }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    {m === "quick"
                      ? <path d="M11 2 L5 11 H10 L9 18 L15 9 H10 Z" fill="hsl(var(--primary))"/>
                      : <path d="M10 2 C10 2 14 6 14 10 C14 13.3 12.2 15 10 15 C7.8 15 6 13.3 6 10 C6 7 8 5 8 5 C8 7 10 8 10 8 C10 6 10 2 10 2Z" fill="hsl(var(--primary))"/>}
                  </svg>
                </div>
                <div style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: "15px",
                  color: active ? "hsl(var(--primary))" : "hsl(var(--foreground))",
                  marginBottom: "2px",
                }}>
                  {m === "quick" ? "Quick Quiz" : "Challenge"}
                </div>
                <div style={{
                  fontSize: "13px",
                  color: "hsl(var(--muted-foreground))",
                  fontWeight: 500,
                }}>
                  {m === "quick" ? "10 questions" : "15 questions"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: "24px" }}>
        <SectionLabel>Category</SectionLabel>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <button
            onClick={() => setSelectedCategory(null)}
            style={chipStyle(selectedCategory === null)}
          >
            Any category
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
              style={chipStyle(selectedCategory === cat)}
            >
              {cat}
            </button>
          ))}
          {categories.length === 0 && (
            <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", padding: "8px 0" }}>
              No categories yet — questions will be added soon.
            </span>
          )}
        </div>
      </div>

      <div style={{ marginBottom: "32px" }}>
        <SectionLabel>Difficulty</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          {(["any", "easy", "medium", "hard"] as const).map((d) => {
            const active = difficulty === d;
            return (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                style={{
                  padding: "14px 12px",
                  borderRadius: "14px",
                  border: active ? "1.5px solid hsl(var(--primary) / 0.7)" : "1.5px solid hsl(var(--border))",
                  background: active
                    ? "linear-gradient(145deg, hsl(var(--primary) / 0.18) 0%, hsl(var(--primary) / 0.08) 100%)"
                    : "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
                  cursor: "pointer",
                  textAlign: "center",
                  WebkitTapHighlightColor: "transparent",
                  transition: "all 0.15s",
                }}
              >
                <div style={{ fontSize: "18px", marginBottom: "4px", color: DIFFICULTY_DOT_COLOR[d] }}>{DIFFICULTY_DOT[d]}</div>
                <div style={{
                  fontWeight: 700,
                  fontSize: "13px",
                  color: active ? "hsl(var(--primary))" : "hsl(var(--foreground))",
                }}>
                  {DIFFICULTY_LABELS[d]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {isLoggedIn && mySources.length > 0 && (
        <div style={{ marginBottom: "28px" }}>
          <SectionLabel>Source filter</SectionLabel>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <button
              onClick={() => setSourceFilter("all")}
              style={chipStyle(sourceFilter === "all")}
            >
              All questions
            </button>
            {mySources.map((src) => (
              <button
                key={src.id}
                onClick={() => setSourceFilter(sourceFilter === src.id ? "all" : src.id)}
                style={chipStyle(sourceFilter === src.id)}
              >
                {src.title.length > 20 ? src.title.slice(0, 20) + "…" : src.title}
              </button>
            ))}
          </div>
          {sourceFilter !== "all" && (
            <p style={{ margin: "6px 0 0", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
              Quiz will use only approved questions from the selected source.
            </p>
          )}
        </div>
      )}

      <button
        onClick={onStart}
        style={{
          width: "100%",
          padding: "18px 24px",
          borderRadius: "18px",
          border: "1px solid hsl(18 100% 68% / 0.4)",
          background: "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
          color: "#fff",
          fontSize: "18px",
          fontWeight: 700,
          fontFamily: "var(--font-display)",
          cursor: "pointer",
          WebkitTapHighlightColor: "transparent",
          letterSpacing: "-0.01em",
          boxShadow: "0 4px 24px hsl(var(--primary) / 0.4), 0 1px 0 hsl(22 100% 72% / 0.3) inset",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px",
        }}
      >
        Start Quiz
      </button>
    </div>
  );
}

/* ─────────── SOURCE MANAGER COMPONENT ─────────── */

interface SourceManagerProps {
  session: { token: string } | null;
  onSignIn: () => void;
  isLoggedIn: boolean;
  onSourcesChanged?: () => void;
}

interface McqSourceItem {
  id: number;
  title: string;
  content: string;
  category: string;
  questionCount: number;
  createdAt: string;
}

interface McqSourceQuestionItem {
  id: number;
  sourceId: number;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation: string;
  difficulty: number;
  status: string;
}

type SourceView = "list" | "review" | "chat";

function SourceManager({ session, onSignIn, isLoggedIn, onSourcesChanged }: SourceManagerProps) {
  const [sources, setSources] = useState<McqSourceItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [formCategory, setFormCategory] = useState("custom");
  const [formState, setFormState] = useState<"idle" | "loading" | "error">("idle");
  const [formError, setFormError] = useState("");
  const [selectedSource, setSelectedSource] = useState<McqSourceItem | null>(null);
  const [sourceView, setSourceView] = useState<SourceView>("list");
  const [pendingQuestions, setPendingQuestions] = useState<McqSourceQuestionItem[]>([]);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generateMsg, setGenerateMsg] = useState("");
  const [approvingAll, setApprovingAll] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<McqSourceQuestionItem>>({});
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "ai"; text: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  const apiBase = getApiBase();
  const authHeader = session?.token ? { Authorization: `Bearer ${session.token}` } : {};

  const loadSources = async () => {
    if (!session?.token) return;
    setLoadingList(true);
    try {
      const r = await fetch(`${apiBase}/api/mcq/sources`, { headers: authHeader });
      const d = await r.json();
      setSources(d.sources ?? []);
      onSourcesChanged?.();
    } catch { setSources([]); }
    finally { setLoadingList(false); }
  };

  useEffect(() => { if (isLoggedIn) loadSources(); else setLoadingList(false); }, [isLoggedIn]);

  const openReview = async (source: McqSourceItem) => {
    setSelectedSource(source);
    setSourceView("review");
    setEditingId(null);
    setEditDraft({});
    setGenerateMsg("");
    setPendingLoading(true);
    try {
      const r = await fetch(`${apiBase}/api/mcq/sources/${source.id}/questions`, { headers: authHeader });
      const d = await r.json();
      setPendingQuestions(d.questions ?? []);
    } catch { setPendingQuestions([]); }
    finally { setPendingLoading(false); }
  };

  const openChat = (source: McqSourceItem) => {
    setSelectedSource(source);
    setSourceView("chat");
    setChatHistory([]);
    setChatInput("");
  };

  const handleCreateSource = async () => {
    if (!formTitle.trim()) {
      setFormError("Title is required.");
      return;
    }
    if (!formContent.trim() && !formUrl.trim()) {
      setFormError("Paste text or enter a URL to scrape.");
      return;
    }
    setFormState("loading");
    setFormError("");
    try {
      const body: Record<string, string> = { title: formTitle.trim(), category: formCategory };
      if (formContent.trim()) body.content = formContent.trim();
      if (formUrl.trim()) body.url = formUrl.trim();
      const r = await fetch(`${apiBase}/api/mcq/sources`, {
        method: "POST",
        headers: { ...authHeader, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        const d = await r.json();
        throw new Error(d.error ?? "Failed");
      }
      setFormTitle(""); setFormContent(""); setFormUrl(""); setFormCategory("custom");
      setShowForm(false);
      setFormState("idle");
      await loadSources();
    } catch (e: unknown) {
      setFormState("error");
      setFormError(e instanceof Error ? e.message : "Failed to save source. Please try again.");
    }
  };

  const handleGenerateQuestions = async (source: McqSourceItem) => {
    setGenerating(true);
    setGenerateMsg("");
    try {
      const r = await fetch(`${apiBase}/api/mcq/sources/${source.id}/generate`, {
        method: "POST",
        headers: authHeader,
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Failed");
      const msg = `✓ Generated ${d.generated ?? 0} questions — review them below.`;
      setSelectedSource(source);
      setSourceView("review");
      setEditingId(null);
      setEditDraft({});
      setPendingLoading(true);
      try {
        const r2 = await fetch(`${apiBase}/api/mcq/sources/${source.id}/questions`, { headers: authHeader });
        const d2 = await r2.json();
        setPendingQuestions(d2.questions ?? []);
      } catch { setPendingQuestions([]); }
      finally { setPendingLoading(false); }
      setGenerateMsg(msg);
    } catch (e: unknown) {
      setGenerateMsg(`Failed: ${e instanceof Error ? e.message : "Unknown error"}`);
    } finally { setGenerating(false); }
  };

  const handleApprove = async (q: McqSourceQuestionItem) => {
    if (!selectedSource) return;
    await fetch(`${apiBase}/api/mcq/sources/${selectedSource.id}/questions/${q.id}/approve`, {
      method: "POST", headers: authHeader,
    });
    setPendingQuestions(prev => prev.filter(p => p.id !== q.id));
    setEditingId(null);
    onSourcesChanged?.();
  };

  const handleApproveAll = async () => {
    if (!selectedSource || pendingQuestions.length === 0) return;
    setApprovingAll(true);
    try {
      const r = await fetch(`${apiBase}/api/mcq/sources/${selectedSource.id}/questions/approve-all`, {
        method: "POST", headers: authHeader,
      });
      const d = await r.json();
      if (r.ok) {
        setPendingQuestions([]);
        setGenerateMsg(`✓ Approved ${d.approved ?? 0} questions — now in your quiz pool.`);
        onSourcesChanged?.();
      }
    } catch { /* ignore */ }
    finally { setApprovingAll(false); }
  };

  const handleReject = async (q: McqSourceQuestionItem) => {
    if (!selectedSource) return;
    await fetch(`${apiBase}/api/mcq/sources/${selectedSource.id}/questions/${q.id}`, {
      method: "DELETE", headers: authHeader,
    });
    setPendingQuestions(prev => prev.filter(p => p.id !== q.id));
    setEditingId(null);
  };

  const handleDeleteSource = async (id: number) => {
    await fetch(`${apiBase}/api/mcq/sources/${id}`, { method: "DELETE", headers: authHeader });
    if (selectedSource?.id === id) { setSelectedSource(null); setSourceView("list"); setPendingQuestions([]); }
    await loadSources();
  };

  const startEdit = (q: McqSourceQuestionItem) => {
    setEditingId(q.id);
    setEditDraft({
      questionText: q.questionText,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      difficulty: q.difficulty,
    });
  };

  const saveEdit = async (q: McqSourceQuestionItem) => {
    if (!selectedSource) return;
    const r = await fetch(`${apiBase}/api/mcq/sources/${selectedSource.id}/questions/${q.id}`, {
      method: "PATCH",
      headers: { ...authHeader, "Content-Type": "application/json" },
      body: JSON.stringify(editDraft),
    });
    if (r.ok) {
      const updated: McqSourceQuestionItem = await r.json();
      setPendingQuestions(prev => prev.map(p => p.id === q.id ? updated : p));
    }
    setEditingId(null);
    setEditDraft({});
  };

  const handleChat = async () => {
    const q = chatInput.trim();
    if (!q || !selectedSource || chatLoading) return;
    setChatInput("");
    setChatHistory(prev => [...prev, { role: "user", text: q }]);
    setChatLoading(true);
    try {
      const r = await fetch(`${apiBase}/api/mcq/sources/${selectedSource.id}/chat`, {
        method: "POST",
        headers: { ...authHeader, "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const d = await r.json();
      setChatHistory(prev => [...prev, { role: "ai", text: d.answer ?? "Sorry, I couldn't generate an answer." }]);
    } catch {
      setChatHistory(prev => [...prev, { role: "ai", text: "Failed to get a response. Please try again." }]);
    } finally { setChatLoading(false); }
  };

  if (!isLoggedIn) {
    return (
      <div style={{ padding: "32px 20px", textAlign: "center" }}>
        <p style={{ marginBottom: "12px" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        </p>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 800, margin: "0 0 8px" }}>
          My Sources
        </h3>
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", margin: "0 0 20px" }}>
          Sign in to paste your own text and generate custom quiz questions from it.
        </p>
        <button
          onClick={onSignIn}
          style={{
            padding: "12px 24px", borderRadius: "14px", border: "none",
            background: "hsl(var(--primary))", color: "#fff",
            fontSize: "14px", fontWeight: 700, cursor: "pointer",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          Sign in to continue
        </button>
      </div>
    );
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", height: "38px", borderRadius: "10px",
    border: "1px solid hsl(var(--border))",
    background: "hsl(var(--background))", color: "hsl(var(--foreground))",
    padding: "0 10px", fontSize: "13px", outline: "none", boxSizing: "border-box",
  };

  return (
    <div style={{ padding: "20px 20px 60px", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <div>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 800, margin: "0 0 2px", letterSpacing: "-0.02em" }}>
            My Sources
          </h3>
          <p style={{ margin: 0, fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
            Paste your notes — AI generates quiz questions from them.
          </p>
        </div>
        {!showForm && sourceView === "list" && (
          <button
            onClick={() => setShowForm(true)}
            style={{
              padding: "8px 14px", borderRadius: "12px", border: "none",
              background: "hsl(var(--primary))", color: "#fff",
              fontSize: "13px", fontWeight: 700, cursor: "pointer",
              WebkitTapHighlightColor: "transparent", flexShrink: 0,
            }}
          >
            + Add Source
          </button>
        )}
      </div>

      {/* Add source form */}
      {showForm && (
        <div style={{
          background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
          borderRadius: "16px", padding: "16px", marginBottom: "16px",
        }}>
          <p style={{ margin: "0 0 12px", fontWeight: 700, fontSize: "14px" }}>New Source</p>

          <div style={{ marginBottom: "10px" }}>
            <input
              type="text"
              placeholder="Source title (e.g. 'Cell Biology Chapter 3')"
              value={formTitle}
              onChange={e => setFormTitle(e.target.value)}
              style={{
                width: "100%", height: "40px", borderRadius: "10px",
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--background))", color: "hsl(var(--foreground))",
                padding: "0 12px", fontSize: "13px", outline: "none", boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ marginBottom: "10px" }}>
            <textarea
              placeholder="Paste your text here (minimum 50 characters)…"
              value={formContent}
              onChange={e => setFormContent(e.target.value)}
              rows={6}
              style={{
                width: "100%", borderRadius: "10px",
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--background))", color: "hsl(var(--foreground))",
                padding: "10px 12px", fontSize: "13px", outline: "none",
                resize: "vertical", boxSizing: "border-box", lineHeight: 1.5,
              }}
            />
            <p style={{ margin: "2px 0 0", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
              {formContent.length}/20000 characters
            </p>
          </div>

          <div style={{ marginBottom: "10px" }}>
            <p style={{ margin: "0 0 4px", fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 600 }}>
              Or fetch text from a URL (optional)
            </p>
            <input
              type="url"
              placeholder="https://example.com/article"
              value={formUrl}
              onChange={e => setFormUrl(e.target.value)}
              style={{
                width: "100%", height: "38px", borderRadius: "10px",
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--background))", color: "hsl(var(--foreground))",
                padding: "0 12px", fontSize: "13px", outline: "none", boxSizing: "border-box",
              }}
            />
            <p style={{ margin: "2px 0 0", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
              If both text and URL are provided, the pasted text takes precedence.
            </p>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <select
              value={formCategory}
              onChange={e => setFormCategory(e.target.value)}
              style={{
                width: "100%", height: "38px", borderRadius: "10px",
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--background))", color: "hsl(var(--foreground))",
                padding: "0 12px", fontSize: "13px", outline: "none",
              }}
            >
              <option value="custom">Custom</option>
              <option value="Science">Science</option>
              <option value="History">History</option>
              <option value="English">English</option>
              <option value="Geography">Geography</option>
              <option value="Life Skills">Life Skills</option>
              <option value="Logic">Logic</option>
              <option value="Debate">Debate</option>
              <option value="Storytelling">Storytelling</option>
            </select>
          </div>

          {formError && <p style={{ color: "hsl(var(--destructive))", fontSize: "13px", margin: "0 0 10px" }}>{formError}</p>}

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={handleCreateSource}
              disabled={formState === "loading"}
              style={{
                flex: 1, height: "40px", borderRadius: "10px", border: "none",
                background: "hsl(var(--primary))", color: "#fff",
                fontSize: "13px", fontWeight: 700, cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              {formState === "loading" ? "Saving…" : "Save Source"}
            </button>
            <button
              onClick={() => { setShowForm(false); setFormError(""); }}
              style={{
                padding: "0 14px", height: "40px", borderRadius: "10px",
                border: "1px solid hsl(var(--border))", background: "none",
                color: "hsl(var(--muted-foreground))", fontSize: "13px",
                cursor: "pointer", WebkitTapHighlightColor: "transparent",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Question review panel */}
      {selectedSource && sourceView === "review" && !showForm && (
        <div style={{ marginBottom: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <button
              onClick={() => { setSelectedSource(null); setSourceView("list"); setPendingQuestions([]); setGenerateMsg(""); }}
              style={{
                background: "none", border: "none",
                color: "hsl(var(--primary))", fontSize: "13px",
                cursor: "pointer", fontWeight: 600, padding: "4px 0",
              }}
            >
              ← Back
            </button>
            <span style={{ fontSize: "13px", fontWeight: 700, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{selectedSource.title}</span>
            <button
              onClick={() => openChat(selectedSource)}
              style={{
                padding: "5px 10px", borderRadius: "8px", border: "1px solid hsl(var(--border))",
                background: "none", color: "hsl(var(--primary))",
                fontSize: "13px", fontWeight: 700, cursor: "pointer",
                WebkitTapHighlightColor: "transparent", flexShrink: 0,
              }}
            >
              Chat
            </button>
          </div>

          <button
            onClick={() => handleGenerateQuestions(selectedSource)}
            disabled={generating}
            style={{
              width: "100%", height: "44px", borderRadius: "12px", border: "none",
              background: generating ? "hsl(var(--muted))" : "hsl(var(--primary))",
              color: "#fff", fontSize: "13px", fontWeight: 700,
              cursor: generating ? "wait" : "pointer",
              WebkitTapHighlightColor: "transparent", marginBottom: "8px",
            }}
          >
            {generating ? "Generating…" : "Generate Questions from this Source (5–15)"}
          </button>

          {generateMsg && (
            <p style={{
              fontSize: "13px", margin: "0 0 12px",
              color: generateMsg.startsWith("✓") ? "#22c55e" : "hsl(var(--destructive))",
              fontWeight: 600,
            }}>
              {generateMsg}
            </p>
          )}

          {pendingLoading ? (
            <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", textAlign: "center", padding: "20px" }}>
              Loading questions…
            </p>
          ) : pendingQuestions.length === 0 ? (
            <div style={{
              background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
              borderRadius: "14px", padding: "20px", textAlign: "center",
            }}>
              <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: 0 }}>
                No pending questions. Generate some using the button above.
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "hsl(var(--muted-foreground))", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  {pendingQuestions.length} pending
                </p>
                <button
                  onClick={handleApproveAll}
                  disabled={approvingAll}
                  style={{
                    padding: "5px 12px", borderRadius: "8px", border: "none",
                    background: "rgba(34,197,94,0.15)", color: "#22c55e",
                    fontSize: "13px", fontWeight: 700, cursor: approvingAll ? "wait" : "pointer",
                    WebkitTapHighlightColor: "transparent",
                  }}
                >
                  {approvingAll ? "Approving…" : "✓ Approve All"}
                </button>
              </div>
              {pendingQuestions.map(q => (
                <div key={q.id} style={{
                  background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
                  borderRadius: "14px", padding: "14px",
                }}>
                  {editingId === q.id ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <textarea
                        value={editDraft.questionText ?? ""}
                        onChange={e => setEditDraft(d => ({ ...d, questionText: e.target.value }))}
                        rows={3}
                        style={{
                          width: "100%", borderRadius: "8px",
                          border: "1px solid hsl(var(--border))",
                          background: "hsl(var(--background))", color: "hsl(var(--foreground))",
                          padding: "8px 10px", fontSize: "13px", outline: "none",
                          resize: "vertical", boxSizing: "border-box",
                        }}
                        placeholder="Question text"
                      />
                      {(["A", "B", "C", "D"] as const).map(opt => (
                        <div key={opt} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <span style={{
                            fontSize: "13px", fontWeight: 700, minWidth: "20px",
                            color: editDraft.correctAnswer === opt ? "#22c55e" : "hsl(var(--muted-foreground))",
                          }}>{opt}</span>
                          <input
                            value={(editDraft[`option${opt}` as keyof typeof editDraft] ?? "") as string}
                            onChange={e => setEditDraft(d => ({ ...d, [`option${opt}`]: e.target.value }))}
                            style={{ ...inputStyle, flex: 1 }}
                            placeholder={`Option ${opt}`}
                          />
                          <button
                            onClick={() => setEditDraft(d => ({ ...d, correctAnswer: opt }))}
                            style={{
                              padding: "4px 8px", borderRadius: "6px", border: "none",
                              background: editDraft.correctAnswer === opt ? "rgba(34,197,94,0.2)" : "hsl(var(--muted))",
                              color: editDraft.correctAnswer === opt ? "#22c55e" : "hsl(var(--muted-foreground))",
                              fontSize: "13px", fontWeight: 700, cursor: "pointer",
                              WebkitTapHighlightColor: "transparent", flexShrink: 0,
                            }}
                          >
                            {editDraft.correctAnswer === opt ? "✓" : "Set"}
                          </button>
                        </div>
                      ))}
                      <input
                        value={(editDraft.explanation ?? "") as string}
                        onChange={e => setEditDraft(d => ({ ...d, explanation: e.target.value }))}
                        style={inputStyle}
                        placeholder="Explanation"
                      />
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          onClick={() => saveEdit(q)}
                          style={{
                            flex: 1, height: "34px", borderRadius: "8px", border: "none",
                            background: "hsl(var(--primary))", color: "#fff",
                            fontSize: "13px", fontWeight: 700, cursor: "pointer",
                          }}
                        >
                          Save changes
                        </button>
                        <button
                          onClick={() => { setEditingId(null); setEditDraft({}); }}
                          style={{
                            padding: "0 12px", height: "34px", borderRadius: "8px",
                            border: "1px solid hsl(var(--border))", background: "none",
                            color: "hsl(var(--muted-foreground))", fontSize: "13px", cursor: "pointer",
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p style={{ margin: "0 0 8px", fontSize: "13px", fontWeight: 600, lineHeight: 1.5 }}>
                        {q.questionText}
                      </p>
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "10px" }}>
                        {(["A", "B", "C", "D"] as const).map(opt => {
                          const text = q[`option${opt}` as keyof typeof q] as string;
                          const correct = q.correctAnswer === opt;
                          return (
                            <div key={opt} style={{
                              display: "flex", alignItems: "center", gap: "6px",
                              padding: "5px 8px", borderRadius: "8px",
                              background: correct ? "rgba(34,197,94,0.1)" : "transparent",
                              border: correct ? "1px solid rgba(34,197,94,0.3)" : "1px solid transparent",
                            }}>
                              <span style={{ fontSize: "13px", fontWeight: 700, color: correct ? "#22c55e" : "hsl(var(--muted-foreground))", minWidth: "16px" }}>{opt}</span>
                              <span style={{ fontSize: "13px", color: correct ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))" }}>{text}</span>
                              {correct && <span style={{ fontSize: "13px", color: "#22c55e", marginLeft: "auto" }}>✓</span>}
                            </div>
                          );
                        })}
                      </div>
                      <p style={{ margin: "0 0 10px", fontSize: "13px", color: "hsl(var(--muted-foreground))", fontStyle: "italic", lineHeight: 1.4 }}>
                        {q.explanation}
                      </p>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          onClick={() => handleApprove(q)}
                          style={{
                            flex: 1, height: "34px", borderRadius: "10px", border: "none",
                            background: "rgba(34,197,94,0.12)", color: "#22c55e",
                            fontSize: "13px", fontWeight: 700, cursor: "pointer",
                            WebkitTapHighlightColor: "transparent",
                          }}
                        >
                          ✓ Approve
                        </button>
                        <button
                          onClick={() => startEdit(q)}
                          style={{
                            padding: "0 12px", height: "34px", borderRadius: "10px",
                            border: "1px solid hsl(var(--border))", background: "none",
                            color: "hsl(var(--foreground))", fontSize: "13px",
                            fontWeight: 600, cursor: "pointer",
                            WebkitTapHighlightColor: "transparent",
                          }}
                        >
                          ✎ Edit
                        </button>
                        <button
                          onClick={() => handleReject(q)}
                          style={{
                            padding: "0 12px", height: "34px", borderRadius: "10px",
                            border: "1px solid hsl(var(--border))", background: "none",
                            color: "hsl(var(--muted-foreground))", fontSize: "13px",
                            fontWeight: 600, cursor: "pointer",
                            WebkitTapHighlightColor: "transparent",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Chat with source panel */}
      {selectedSource && sourceView === "chat" && !showForm && (
        <div style={{ marginBottom: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <button
              onClick={() => openReview(selectedSource)}
              style={{
                background: "none", border: "none",
                color: "hsl(var(--primary))", fontSize: "13px",
                cursor: "pointer", fontWeight: 600, padding: "4px 0",
              }}
            >
              ← Review
            </button>
            <button
              onClick={() => { setSelectedSource(null); setSourceView("list"); }}
              style={{
                background: "none", border: "none",
                color: "hsl(var(--muted-foreground))", fontSize: "13px",
                cursor: "pointer", fontWeight: 500, padding: "4px 0",
              }}
            >
              Sources
            </button>
            <span style={{ marginLeft: "auto", fontSize: "13px", fontWeight: 700, color: "hsl(var(--primary))" }}>
              Chat with Source
            </span>
          </div>

          <div style={{
            background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
            borderRadius: "14px", padding: "10px", marginBottom: "8px",
          }}>
            <p style={{ margin: "0 0 4px", fontSize: "13px", fontWeight: 700, color: "hsl(var(--muted-foreground))", letterSpacing: "0.05em", textTransform: "uppercase" }}>
              Source: {selectedSource.title}
            </p>
            <p style={{ margin: 0, fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
              Ask any question about this material. Claude will answer based only on the source text.
            </p>
          </div>

          <div style={{
            minHeight: "200px", maxHeight: "380px", overflowY: "auto",
            display: "flex", flexDirection: "column", gap: "10px",
            marginBottom: "10px", padding: "4px 0",
          }}>
            {chatHistory.length === 0 && (
              <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", textAlign: "center", padding: "32px 16px" }}>
                Ask a question about this source to get started.
              </p>
            )}
            {chatHistory.map((msg, i) => (
              <div key={i} style={{
                maxWidth: "88%",
                alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                background: msg.role === "user"
                  ? "hsl(var(--primary))"
                  : "hsl(var(--card))",
                border: msg.role === "ai" ? "1px solid hsl(var(--border))" : "none",
                borderRadius: msg.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                padding: "10px 13px",
              }}>
                <p style={{
                  margin: 0, fontSize: "13px", lineHeight: 1.55,
                  color: msg.role === "user" ? "#fff" : "hsl(var(--foreground))",
                  whiteSpace: "pre-wrap",
                }}>
                  {msg.text}
                </p>
              </div>
            ))}
            {chatLoading && (
              <div style={{
                alignSelf: "flex-start",
                background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
                borderRadius: "14px 14px 14px 4px", padding: "10px 13px",
              }}>
                <p style={{ margin: 0, fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
                  Thinking…
                </p>
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleChat(); } }}
              placeholder="Ask a question about this source…"
              style={{
                flex: 1, height: "42px", borderRadius: "12px",
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--background))", color: "hsl(var(--foreground))",
                padding: "0 14px", fontSize: "13px", outline: "none",
              }}
            />
            <button
              onClick={handleChat}
              disabled={chatLoading || !chatInput.trim()}
              style={{
                width: "42px", height: "42px", borderRadius: "12px", border: "none",
                background: "hsl(var(--primary))", color: "#fff",
                fontSize: "18px", cursor: chatLoading || !chatInput.trim() ? "default" : "pointer",
                opacity: chatLoading || !chatInput.trim() ? 0.5 : 1,
                WebkitTapHighlightColor: "transparent", flexShrink: 0,
              }}
            >
              ↑
            </button>
          </div>
        </div>
      )}

      {/* Sources list */}
      {sourceView === "list" && !showForm && (
        loadingList ? (
          <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", textAlign: "center", padding: "32px" }}>
            Loading sources…
          </p>
        ) : sources.length === 0 ? (
          <div style={{
            background: "hsl(var(--card))", border: "2px dashed hsl(var(--border))",
            borderRadius: "16px", padding: "32px 20px", textAlign: "center",
          }}>
            <p style={{ margin: "0 0 8px" }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.4"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </p>
            <p style={{ fontWeight: 700, fontSize: "14px", margin: "0 0 6px" }}>No sources yet</p>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", margin: "0 0 16px" }}>
              Paste any text — lesson notes, textbook excerpts, articles — and AI generates quiz questions from it.
            </p>
            <button
              onClick={() => setShowForm(true)}
              style={{
                padding: "10px 20px", borderRadius: "12px", border: "none",
                background: "hsl(var(--primary))", color: "#fff",
                fontSize: "13px", fontWeight: 700, cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              + Add your first source
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {sources.map(src => (
              <div key={src.id} style={{
                background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
                borderRadius: "14px", padding: "14px",
                display: "flex", alignItems: "flex-start", gap: "12px",
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: "0 0 3px", fontWeight: 700, fontSize: "13px" }}>{src.title}</p>
                  <p style={{ margin: "0 0 6px", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
                    {src.category} · {src.content.trim().split(/\s+/).filter(Boolean).length.toLocaleString()} words · {src.questionCount} questions
                  </p>
                  <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                    <button
                      onClick={() => openReview(src)}
                      style={{
                        padding: "5px 10px", borderRadius: "8px", border: "none",
                        background: "hsl(var(--primary)/0.12)", color: "hsl(var(--primary))",
                        fontSize: "13px", fontWeight: 700, cursor: "pointer",
                        WebkitTapHighlightColor: "transparent",
                      }}
                    >
                      Generate &amp; Review
                    </button>
                    <button
                      onClick={() => openChat(src)}
                      style={{
                        padding: "5px 10px", borderRadius: "8px",
                        border: "1px solid hsl(var(--border))", background: "none",
                        color: "hsl(var(--foreground))",
                        fontSize: "13px", fontWeight: 700, cursor: "pointer",
                        WebkitTapHighlightColor: "transparent",
                      }}
                    >
                      Chat
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteSource(src.id)}
                  style={{
                    background: "none", border: "none",
                    color: "hsl(var(--muted-foreground))", fontSize: "16px",
                    cursor: "pointer", padding: "2px",
                    WebkitTapHighlightColor: "transparent", flexShrink: 0, opacity: 0.6,
                  }}
                  title="Delete source"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

function chipStyle(active: boolean): React.CSSProperties {
  return {
    padding: "8px 14px",
    borderRadius: "12px",
    border: active ? "1.5px solid hsl(var(--primary) / 0.7)" : "1.5px solid hsl(var(--border))",
    background: active
      ? "hsl(var(--primary) / 0.12)"
      : "hsl(var(--card))",
    color: active ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: active ? 700 : 500,
    WebkitTapHighlightColor: "transparent",
    transition: "all 0.15s",
    whiteSpace: "nowrap",
  };
}
