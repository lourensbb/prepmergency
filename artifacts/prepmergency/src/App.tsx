import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useGenerateLesson } from "@workspace/api-client-react";
import type { LessonPlan, GenerateLessonBody } from "@workspace/api-client-react";
import { getRandomOfflineLesson } from "@/lib/offline-library";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Home from "@/pages/Home";
import Browse from "@/pages/Browse";
import Saved from "@/pages/Saved";
import Library from "@/pages/Library";
import Community from "@/pages/Community";
import Quiz from "@/pages/Quiz";
import Missions from "@/pages/Missions";
import LessonCard from "@/components/LessonCard";
import AuthGate from "@/components/AuthGate";
import GeneratingScreen from "@/components/GeneratingScreen";
import Onboarding, { ONBOARDING_KEY } from "@/components/Onboarding";
import Upgrade from "@/pages/Upgrade";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

type Tab = "home" | "browse" | "saved" | "library" | "community" | "quiz" | "missions";
type LessonSource = "chaos" | "browse" | "saved" | "library";

interface ActiveLesson {
  lesson: LessonPlan;
  source: LessonSource;
  dbSource?: "ai" | "community";
  filters?: GenerateLessonBody;
}

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  );
}

function BrowseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function SavedIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function LibraryIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function CommunityIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function QuizIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function MissionsIcon() {
  return <span style={{ fontSize: "20px", lineHeight: 1 }}>🎯</span>;
}

function useFadeKey(value: string) {
  const [fadeIn, setFadeIn] = useState(true);

  useEffect(() => {
    setFadeIn(false);
    const t = requestAnimationFrame(() => {
      requestAnimationFrame(() => setFadeIn(true));
    });
    return () => cancelAnimationFrame(t);
  }, [value]);

  return fadeIn;
}

function AppInner() {
  const { checkAndConsumeQuota, user, logout } = useAuth();
  const [tab, setTab] = useState<Tab>("home");
  const [activeLesson, setActiveLesson] = useState<ActiveLesson | null>(null);
  const [lessonVisible, setLessonVisible] = useState(false);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [pendingFilters, setPendingFilters] = useState<GenerateLessonBody | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem(ONBOARDING_KEY));
  const [showUpgrade, setShowUpgrade] = useState(false);
  const fadingIn = useFadeKey(tab);

  const generateMutation = useGenerateLesson({
    mutation: {
      onSuccess: (data, variables) => {
        setActiveLesson({
          lesson: data,
          source: "browse",
          filters: variables.data,
        });
      },
      onError: (_, variables) => {
        setActiveLesson({
          lesson: getRandomOfflineLesson(),
          source: "browse",
          filters: variables.data,
        });
      },
    },
  });

  const nextMutation = useGenerateLesson({
    mutation: {
      onSuccess: (data) => {
        setActiveLesson((prev) => ({
          lesson: data,
          source: "browse",
          filters: prev?.filters,
        }));
      },
      onError: () => {
        setActiveLesson((prev) => ({
          lesson: getRandomOfflineLesson(),
          source: prev?.source ?? "browse",
          filters: prev?.filters,
        }));
      },
    },
  });

  useEffect(() => {
    if (activeLesson) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setLessonVisible(true));
      });
    } else {
      setLessonVisible(false);
    }
  }, [activeLesson]);

  const doGenerate = (filters: GenerateLessonBody) => {
    setTab("browse");
    generateMutation.mutate({ data: filters });
  };

  const handleChaosMode = () => {
    setActiveLesson({ lesson: getRandomOfflineLesson(), source: "chaos" });
  };

  const handleGenerateRequest = (filters: GenerateLessonBody) => {
    const result = checkAndConsumeQuota();
    if (result === "gate") {
      setPendingFilters(filters);
      setShowAuthGate(true);
    } else {
      doGenerate(filters);
    }
  };

  const handleAuthSuccess = () => {
    setShowAuthGate(false);
    if (pendingFilters) {
      const f = pendingFilters;
      setPendingFilters(null);
      doGenerate(f);
    }
  };

  const handleSavedSelect = (lesson: LessonPlan) => {
    setActiveLesson({ lesson, source: "saved" });
  };

  const handleClose = () => {
    setLessonVisible(false);
    setTimeout(() => setActiveLesson(null), 250);
  };

  const handleNext = () => {
    if (!activeLesson) return;
    if (activeLesson.source === "chaos") {
      setActiveLesson({ lesson: getRandomOfflineLesson(), source: "chaos" });
    } else if (activeLesson.source === "browse" && activeLesson.filters) {
      const result = checkAndConsumeQuota();
      if (result === "gate") {
        setPendingFilters(activeLesson.filters);
        setShowAuthGate(true);
      } else {
        nextMutation.mutate({ data: activeLesson.filters });
      }
    }
  };

  const tabs: { id: Tab; label: string; Icon: React.FC }[] = [
    { id: "home", label: "Home", Icon: HomeIcon },
    { id: "browse", label: "Browse", Icon: BrowseIcon },
    { id: "library", label: "Library", Icon: LibraryIcon },
    { id: "saved", label: "Saved", Icon: SavedIcon },
    { id: "community", label: "Community", Icon: CommunityIcon },
    { id: "quiz", label: "Quiz", Icon: QuizIcon },
    { id: "missions", label: "Missions", Icon: MissionsIcon },
  ];

  const initials = user
    ? user.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
    : null;

  const isGenerating = generateMutation.isPending || nextMutation.isPending;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100dvh", backgroundColor: "var(--color-background)", color: "var(--color-foreground)", position: "relative", overflow: "hidden" }}>
      {showOnboarding && (
        <Onboarding onDone={() => setShowOnboarding(false)} />
      )}
      {initials && (
        <div
          title={`${user!.name} — tap to sign out`}
          onClick={logout}
          style={{
            position: "absolute",
            top: "12px",
            right: "16px",
            zIndex: 10,
            width: "36px",
            height: "36px",
            borderRadius: "50%",
            backgroundColor: "hsl(var(--primary))",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: "0.05em",
            WebkitTapHighlightColor: "transparent",
            flexShrink: 0,
          }}
          role="button"
          aria-label={`Signed in as ${user!.name}. Tap to sign out.`}
        >
          {initials}
        </div>
      )}

      <div style={{ flex: 1, overflowY: "auto", position: "relative" }}>
        {isGenerating ? (
          <GeneratingScreen />
        ) : (
          <div style={{
            opacity: fadingIn ? 1 : 0,
            transition: "opacity 0.18s ease",
          }}>
            {tab === "home" && (
              <Home
                onChaosMode={handleChaosMode}
                onBrowse={() => setTab("browse")}
                onSignIn={() => setShowAuthGate(true)}
                isLoggedIn={!!user}
                onVoiceMission={() => setTab("missions")}
                onShowOnboarding={() => setShowOnboarding(true)}
                onUpgrade={() => setShowUpgrade(true)}
              />
            )}
            {tab === "browse" && (
              <Browse
                onGenerateRequest={handleGenerateRequest}
                onChaosMode={handleChaosMode}
              />
            )}
            {tab === "library" && (
              <Library
                onLessonSelect={(lesson, dbSource) => setActiveLesson({ lesson, source: "library", dbSource })}
              />
            )}
            {tab === "saved" && <Saved onLessonSelect={handleSavedSelect} />}
            {tab === "community" && (
              <Community onSignIn={() => setShowAuthGate(true)} />
            )}
            {tab === "quiz" && (
              <Quiz onSignIn={() => setShowAuthGate(true)} />
            )}
            {tab === "missions" && <Missions />}
          </div>
        )}
      </div>

      <nav
        data-print-hide
        role="navigation"
        aria-label="Main navigation"
        style={{
          display: "flex",
          borderTop: "1px solid hsl(var(--border))",
          backgroundColor: "hsl(var(--card))",
          flexShrink: 0,
        }}
      >
        {tabs.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                padding: "10px 0 14px",
                minHeight: "56px",
                border: "none",
                background: "none",
                cursor: "pointer",
                color: active ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                transition: "color 0.15s",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              <Icon />
              <span style={{ fontSize: "11px", fontWeight: active ? 600 : 400, letterSpacing: "0.02em" }}>{label}</span>
            </button>
          );
        })}
      </nav>
      <div
        data-print-hide
        role="contentinfo"
        style={{
          textAlign: "center",
          padding: "6px 16px 8px",
          backgroundColor: "hsl(var(--card))",
          borderTop: "1px solid hsl(var(--border) / 0.5)",
          flexShrink: 0,
        }}
      >
        <p style={{
          fontSize: "10px",
          lineHeight: 1.5,
          color: "hsl(var(--muted-foreground))",
          margin: 0,
          opacity: 0.75,
        }}>
          All activities are designed for supervised classroom use only. Teachers remain fully responsible for learner welfare. No learner data is ever collected or stored.
        </p>
        <p style={{
          fontSize: "11px",
          lineHeight: 1.5,
          color: "hsl(var(--muted-foreground))",
          margin: "6px 0 0",
          opacity: 0.75,
        }}>
          © 2026 Lourens Breytenbach. All Rights Reserved.
        </p>
      </div>

      {activeLesson && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 50,
            opacity: lessonVisible ? 1 : 0,
            transform: lessonVisible ? "translateY(0)" : "translateY(32px)",
            transition: "opacity 0.25s ease, transform 0.25s ease",
          }}
        >
          <LessonCard
            lesson={activeLesson.lesson}
            source={activeLesson.source}
            dbSource={activeLesson.dbSource}
            onClose={handleClose}
            onNext={handleNext}
            nextLoading={nextMutation.isPending}
          />
        </div>
      )}

      {showAuthGate && (
        <AuthGate
          onSuccess={handleAuthSuccess}
          onDismiss={pendingFilters ? undefined : () => setShowAuthGate(false)}
          trigger={pendingFilters ? "quota" : "voluntary"}
        />
      )}

      {showUpgrade && (
        <div style={{
          position: "absolute",
          inset: 0,
          zIndex: 60,
          background: "hsl(var(--background))",
          overflowY: "auto",
        }}>
          <Upgrade onBack={() => setShowUpgrade(false)} />
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
