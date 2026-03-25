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

const OPTION_KEYS = ["A", "B", "C", "D"] as const;

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  any: "Any level",
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const DIFFICULTY_EMOJI: Record<Difficulty, string> = {
  any: "🎯",
  easy: "🟢",
  medium: "🟡",
  hard: "🔴",
};

const DIFFICULTY_MAP: Record<Exclude<Difficulty, "any">, number> = {
  easy: 2,
  medium: 3,
  hard: 5,
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{
      fontSize: "11px",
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

  const [screen, setScreen] = useState<Screen>("start");
  const [mode, setMode] = useState<QuizMode>("quick");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("any");
  const [categories, setCategories] = useState<string[]>([]);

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

      const res = await fetch(`${getApiBase()}/api/mcq/questions?${params}`);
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
    return <StartScreen
      mode={mode}
      setMode={setMode}
      difficulty={difficulty}
      setDifficulty={setDifficulty}
      selectedCategory={selectedCategory}
      setSelectedCategory={setSelectedCategory}
      categories={categories}
      onStart={startQuiz}
    />;
  }

  if (screen === "loading") {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "16px" }}>
        <div style={{ fontSize: "48px", animation: "spin 1s linear infinite" }}>⚡</div>
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "15px" }}>Loading questions…</p>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (screen === "empty") {
    return (
      <div style={{ padding: "32px 24px", maxWidth: "480px", margin: "0 auto", textAlign: "center" }}>
        <div style={{ fontSize: "56px", marginBottom: "20px" }}>📭</div>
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
              fontSize: "11px",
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
              fontSize: "11px",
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
              <span style={{ fontSize: "20px" }}>{isCorrect ? "✅" : "❌"}</span>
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
            {currentIdx + 1 >= questions.length ? "🏁 Finish Quiz" : "Next Question →"}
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

    const emoji = pct >= 80 ? "🏆" : pct >= 60 ? "🎉" : pct >= 40 ? "💪" : "😅";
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
          <div style={{ fontSize: "56px", marginBottom: "12px" }}>{emoji}</div>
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
            <span style={{ fontSize: "18px" }}>⚡</span>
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
                <div style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>Total XP</div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "20px", color: "hsl(var(--foreground))" }}>{finalStats.xp}</div>
              </div>
              <div style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: "12px",
                background: "hsl(var(--muted))",
                textAlign: "center",
              }}>
                <div style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>Level</div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "20px", color: "hsl(var(--foreground))" }}>{finalStats.level}</div>
              </div>
              <div style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: "12px",
                background: "hsl(var(--muted))",
                textAlign: "center",
              }}>
                <div style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>Streak</div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "20px", color: "hsl(var(--foreground))" }}>🔥{finalStats.streak}</div>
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
              <span>📉</span> Focus areas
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
            🔄 Retry same settings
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
  onStart: () => void;
}

function StartScreen({
  mode, setMode,
  difficulty, setDifficulty,
  selectedCategory, setSelectedCategory,
  categories,
  onStart,
}: StartScreenProps) {
  return (
    <div style={{ padding: "24px 20px 48px", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{ marginBottom: "28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
          <span style={{ fontSize: "28px" }}>🌌</span>
          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: "22px",
            fontWeight: 800,
            margin: 0,
            letterSpacing: "-0.02em",
          }}>
            Galaxy MCQ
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
                <div style={{ fontSize: "24px", marginBottom: "6px" }}>
                  {m === "quick" ? "⚡" : "🔥"}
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
                  fontSize: "12px",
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
            🎯 Any category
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
                <div style={{ fontSize: "18px", marginBottom: "4px" }}>{DIFFICULTY_EMOJI[d]}</div>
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
        <span>🚀</span>
        Start Quiz
      </button>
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
