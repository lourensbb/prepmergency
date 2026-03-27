import { useState, useEffect, useCallback } from "react";
import { categoryStyle } from "@/components/LessonCard";
import { useAuth } from "@/contexts/AuthContext";

interface CommunityLesson {
  id: number;
  title: string;
  category: string;
  source: "ai" | "community";
  generatedAt: string;
  status: string;
  timeAvailable?: string | null;
  classSize?: string | null;
  voteCount: number;
}

interface CommunityFeed {
  trending: CommunityLesson[];
  recommended: CommunityLesson[];
  userVotes: number[];
  skoolUrl: string;
}

function getApiBase(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

function StarRating({ count }: { count: number }) {
  const filled = Math.min(5, Math.round(count / 2));
  return (
    <span style={{ color: "hsl(45 100% 60%)", fontSize: "13px", letterSpacing: "-1px" }}>
      {"★".repeat(filled)}{"☆".repeat(5 - filled)}
    </span>
  );
}

function CategoryBadge({ category }: { category: string }) {
  const style = categoryStyle(category);
  return (
    <span style={{
      fontSize: "13px",
      fontWeight: 700,
      padding: "2px 8px",
      borderRadius: "8px",
      backgroundColor: style.bg,
      color: style.text,
      letterSpacing: "0.04em",
      flexShrink: 0,
    }}>
      {category}
    </span>
  );
}

function LessonFeedCard({
  lesson,
  hasVoted,
  isLoggedIn,
  onVote,
  onSignIn,
}: {
  lesson: CommunityLesson;
  hasVoted: boolean;
  isLoggedIn: boolean;
  onVote: (id: number) => void;
  onSignIn: () => void;
}) {
  const [pressing, setPressing] = useState(false);

  const handleVoteClick = () => {
    if (!isLoggedIn) {
      onSignIn();
      return;
    }
    onVote(lesson.id);
  };

  return (
    <div style={{
      backgroundColor: "hsl(var(--card))",
      border: "1px solid hsl(var(--border))",
      borderRadius: "16px",
      padding: "14px 16px",
      display: "flex",
      alignItems: "flex-start",
      gap: "12px",
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "6px" }}>
          <CategoryBadge category={lesson.category} />
          {lesson.timeAvailable && (
            <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 500 }}>
              ⏱ {lesson.timeAvailable} min
            </span>
          )}
        </div>
        <p style={{
          margin: "0 0 6px",
          fontSize: "14px",
          fontWeight: 600,
          color: "hsl(var(--foreground))",
          lineHeight: 1.35,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}>
          {lesson.title}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <StarRating count={lesson.voteCount} />
          <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
            {lesson.voteCount} teacher{lesson.voteCount !== 1 ? "s" : ""} used this week
          </span>
        </div>
      </div>
      <button
        onClick={handleVoteClick}
        onPointerDown={() => setPressing(true)}
        onPointerUp={() => setPressing(false)}
        onPointerLeave={() => setPressing(false)}
        title={isLoggedIn ? (hasVoted ? "Remove upvote" : "Upvote this lesson") : "Sign in to upvote"}
        style={{
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "2px",
          width: "44px",
          minHeight: "48px",
          borderRadius: "12px",
          border: hasVoted ? "1px solid hsl(var(--primary) / 0.5)" : "1px solid hsl(var(--border))",
          backgroundColor: hasVoted ? "hsl(var(--primary) / 0.12)" : "hsl(var(--card))",
          color: hasVoted ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
          cursor: "pointer",
          transform: pressing ? "scale(0.92)" : "scale(1)",
          transition: "transform 0.1s ease, background-color 0.15s, border-color 0.15s, color 0.15s",
          WebkitTapHighlightColor: "transparent",
          padding: "8px 4px",
        }}
      >
        <span style={{ fontSize: "16px", lineHeight: 1 }}>▲</span>
        <span style={{ fontSize: "13px", fontWeight: 600 }}>{lesson.voteCount}</span>
      </button>
    </div>
  );
}

interface CommunityProps {
  onSignIn: () => void;
}

export default function Community({ onSignIn }: CommunityProps) {
  const { session, isLoggedIn } = useAuth();
  const [feed, setFeed] = useState<CommunityFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [votingIds, setVotingIds] = useState<Set<number>>(new Set());

  const fetchFeed = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers: Record<string, string> = {};
      if (session?.token) {
        headers["Authorization"] = `Bearer ${session.token}`;
      }
      const res = await fetch(`${getApiBase()}/api/community/trending`, { headers });
      if (!res.ok) throw new Error("Failed to load community feed");
      const data = await res.json() as CommunityFeed;
      setFeed(data);
    } catch {
      setError("Couldn't load the community feed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [session?.token]);

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  const handleVote = async (lessonId: number) => {
    if (!session?.token || votingIds.has(lessonId)) return;

    setVotingIds(prev => new Set(prev).add(lessonId));

    const wasVoted = feed?.userVotes.includes(lessonId) ?? false;

    setFeed(prev => {
      if (!prev) return prev;
      const newVotes = wasVoted
        ? prev.userVotes.filter(id => id !== lessonId)
        : [...prev.userVotes, lessonId];
      const delta = wasVoted ? -1 : 1;
      const updateList = (list: CommunityLesson[]) =>
        list.map(l => l.id === lessonId ? { ...l, voteCount: Math.max(0, l.voteCount + delta) } : l);
      return {
        ...prev,
        userVotes: newVotes,
        trending: updateList(prev.trending),
        recommended: updateList(prev.recommended),
      };
    });

    try {
      const res = await fetch(`${getApiBase()}/api/community/votes/${lessonId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (!res.ok) throw new Error("Vote failed");
    } catch {
      setFeed(prev => {
        if (!prev) return prev;
        const revertVotes = wasVoted
          ? [...prev.userVotes, lessonId]
          : prev.userVotes.filter(id => id !== lessonId);
        const delta = wasVoted ? 1 : -1;
        const revertList = (list: CommunityLesson[]) =>
          list.map(l => l.id === lessonId ? { ...l, voteCount: Math.max(0, l.voteCount + delta) } : l);
        return {
          ...prev,
          userVotes: revertVotes,
          trending: revertList(prev.trending),
          recommended: revertList(prev.recommended),
        };
      });
    } finally {
      setVotingIds(prev => {
        const next = new Set(prev);
        next.delete(lessonId);
        return next;
      });
    }
  };

  const skoolUrl = feed?.skoolUrl ?? "https://skool.com";

  return (
    <div style={{
      minHeight: "calc(100dvh - 65px)",
      padding: "24px 16px 40px",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
    }}>
      <div>
        <h2 style={{
          fontFamily: "var(--font-display)",
          fontSize: "24px",
          fontWeight: 800,
          margin: "0 0 4px",
          letterSpacing: "-0.02em",
          color: "hsl(var(--foreground))",
        }}>
          Community
        </h2>
        <p style={{ margin: 0, fontSize: "14px", color: "hsl(var(--muted-foreground))", lineHeight: 1.5 }}>
          See what your fellow teachers are using this week.
        </p>
      </div>

      <div style={{
        backgroundColor: "hsl(var(--card))",
        border: "1px solid hsl(var(--primary) / 0.3)",
        borderRadius: "18px",
        padding: "18px 20px",
        background: "linear-gradient(135deg, hsl(var(--primary) / 0.08) 0%, hsl(var(--card)) 60%)",
      }}>
        <div style={{ marginBottom: "12px" }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            <rect x="3" y="8" width="16" height="12" rx="2" stroke="hsl(var(--primary))" strokeWidth="1.5" fill="none" opacity="0.6"/>
            <rect x="8" y="14" width="6" height="6" rx="1" fill="hsl(var(--primary))" opacity="0.4"/>
            <path d="M1 10 L11 3 L21 10" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6"/>
          </svg>
          <h3 style={{
            margin: "6px 0 4px",
            fontFamily: "var(--font-display)",
            fontSize: "17px",
            fontWeight: 700,
            color: "hsl(var(--foreground))",
          }}>
            PrepMergency Community on Skool
          </h3>
          <p style={{ margin: 0, fontSize: "13px", color: "hsl(var(--muted-foreground))", lineHeight: 1.5 }}>
            Ask questions, share Secret Weapon lessons, and celebrate wins with teachers just like you.
          </p>
        </div>
        <a
          href={skoolUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "block",
            width: "100%",
            padding: "13px 20px",
            borderRadius: "14px",
            background: "linear-gradient(160deg, hsl(22 100% 62%) 0%, hsl(14 100% 54%) 100%)",
            color: "#fff",
            fontSize: "15px",
            fontWeight: 700,
            fontFamily: "var(--font-display)",
            textDecoration: "none",
            textAlign: "center",
            boxShadow: "0 4px 16px hsl(var(--primary) / 0.35)",
            letterSpacing: "-0.01em",
          }}
        >
          Join the Community on Skool →
        </a>
      </div>

      {loading && (
        <div style={{ textAlign: "center", padding: "32px 0", color: "hsl(var(--muted-foreground))", fontSize: "14px" }}>
          Loading community feed…
        </div>
      )}

      {error && (
        <div style={{
          textAlign: "center",
          padding: "20px",
          backgroundColor: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          borderRadius: "16px",
          color: "hsl(var(--muted-foreground))",
          fontSize: "14px",
        }}>
          <p style={{ margin: "0 0 12px" }}>{error}</p>
          <button
            onClick={fetchFeed}
            style={{
              background: "none",
              border: "1px solid hsl(var(--border))",
              borderRadius: "10px",
              padding: "8px 18px",
              color: "hsl(var(--foreground))",
              fontSize: "13px",
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && feed && (
        <>
          <section>
            <h3 style={{
              margin: "0 0 12px",
              fontSize: "15px",
              fontWeight: 700,
              color: "hsl(var(--foreground))",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}>
              Trending this week
            </h3>
            {feed.trending.length === 0 ? (
              <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "14px", margin: 0, padding: "12px 0" }}>
                No trending lessons yet — be the first to upvote!
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {feed.trending.map(lesson => (
                  <LessonFeedCard
                    key={lesson.id}
                    lesson={lesson}
                    hasVoted={feed.userVotes.includes(lesson.id)}
                    isLoggedIn={isLoggedIn}
                    onVote={handleVote}
                    onSignIn={onSignIn}
                  />
                ))}
              </div>
            )}
          </section>

          <section>
            <h3 style={{
              margin: "0 0 4px",
              fontSize: "15px",
              fontWeight: 700,
              color: "hsl(var(--foreground))",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}>
              Recommended by colleagues
            </h3>
            <p style={{ margin: "0 0 12px", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
              Community lessons marked as favourites by other teachers
            </p>
            {feed.recommended.length === 0 ? (
              <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "14px", margin: 0, padding: "12px 0" }}>
                No community lessons yet. Submit one via the Library tab!
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {feed.recommended.map(lesson => (
                  <LessonFeedCard
                    key={lesson.id}
                    lesson={lesson}
                    hasVoted={feed.userVotes.includes(lesson.id)}
                    isLoggedIn={isLoggedIn}
                    onVote={handleVote}
                    onSignIn={onSignIn}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {!isLoggedIn && (
        <div style={{
          backgroundColor: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          borderRadius: "16px",
          padding: "16px",
          textAlign: "center",
        }}>
          <p style={{ margin: "0 0 10px", fontSize: "13px", color: "hsl(var(--muted-foreground))", lineHeight: 1.5 }}>
            Sign in to upvote lessons and help your colleagues discover the best activities.
          </p>
          <button
            onClick={onSignIn}
            style={{
              background: "none",
              border: "1px solid hsl(var(--primary) / 0.4)",
              borderRadius: "10px",
              padding: "9px 20px",
              color: "hsl(var(--primary))",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            Sign in / Create account
          </button>
        </div>
      )}
    </div>
  );
}
