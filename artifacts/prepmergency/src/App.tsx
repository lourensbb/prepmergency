import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useGenerateLesson, setAuthTokenGetter } from "@workspace/api-client-react";
import type { LessonPlan, GenerateLessonBody } from "@workspace/api-client-react";
import { getSession } from "@/lib/auth";
import { getRandomOfflineLesson, OFFLINE_LIBRARY } from "@/lib/offline-library";
import { categoryStyle } from "@/components/LessonCard";
import type { CaiusMood } from "@/components/MascotSlot";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Home from "@/pages/Home";
import Browse from "@/pages/Browse";
import Saved from "@/pages/Saved";
import Library from "@/pages/Library";
import Community from "@/pages/Community";
import Quiz from "@/pages/Quiz";
import Missions from "@/pages/Missions";
import LessonCard from "@/components/LessonCard";
import BreakRoom from "@/components/BreakRoom";
import AuthGate from "@/components/AuthGate";
import GeneratingScreen from "@/components/GeneratingScreen";
import Onboarding, { ONBOARDING_KEY } from "@/components/Onboarding";
import Upgrade from "@/pages/Upgrade";
import Benefits from "@/pages/Benefits";
import ProNudge, { shouldShowNudge, SaveNudge, shouldShowSaveNudge } from "@/components/ProNudge";
import { ExplainerVideo } from "@/pages/ExplainerVideo";
import JoinPage from "@/pages/JoinPage";
import { Docs } from "@/pages/Docs";
import { Script } from "@/pages/Script";
import FunFacts from "@/pages/FunFacts";
import Legal from "@/pages/Legal";
import About from "@/pages/About";
import CaiusChat from "@/components/CaiusChat";

setAuthTokenGetter(() => getSession()?.token ?? null);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

type Tab = "home" | "browse" | "saved" | "library" | "community" | "quiz" | "missions" | "facts" | "caius";
type LessonSource = "chaos" | "browse" | "saved" | "library";

interface ActiveLesson {
  lesson: LessonPlan;
  source: LessonSource;
  dbSource?: "ai" | "community";
  filters?: GenerateLessonBody;
}

interface LessonPickerData {
  aiLesson: LessonPlan;
  alternatives: LessonPlan[];
  filters?: GenerateLessonBody;
}

function getApiBase(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

function pickAlternatives(energy: string | undefined, excludeTitle: string): LessonPlan[] {
  let pool = OFFLINE_LIBRARY.filter(l => l.title !== excludeTitle);
  if (energy === "calm") {
    const preferred = pool.filter(l => l.category === "Logic" || l.category === "Life Skills" || l.category === "Drawing");
    pool = [...preferred, ...pool.filter(l => !preferred.includes(l))];
  } else if (energy === "high") {
    const preferred = pool.filter(l => l.category === "Debate" || l.category === "Group Game" || l.category === "Storytelling");
    pool = [...preferred, ...pool.filter(l => !preferred.includes(l))];
  }
  const seen = new Set<string>();
  const result: LessonPlan[] = [];
  for (const l of pool) {
    if (!seen.has(l.title)) {
      seen.add(l.title);
      result.push(l);
    }
    if (result.length >= 2) break;
  }
  return result;
}

function LessonPickerScreen({
  data,
  onPick,
  onClose,
}: {
  data: LessonPickerData;
  onPick: (lesson: LessonPlan, source: LessonSource) => void;
  onClose: () => void;
}) {
  const cards = [
    { lesson: data.aiLesson, badge: "AI generated for you", badgeColor: "hsl(var(--primary))", source: "browse" as LessonSource },
    ...data.alternatives.map(l => ({ lesson: l, badge: "From the library", badgeColor: "hsl(var(--muted-foreground))", source: "library" as LessonSource })),
  ];
  return (
    <div style={{
      position: "absolute", inset: 0, zIndex: 50,
      backgroundColor: "hsl(var(--background))",
      overflowY: "auto",
      display: "flex", flexDirection: "column",
    }}>
      <div style={{
        position: "sticky", top: 0, zIndex: 10,
        backgroundColor: "hsl(var(--card))",
        borderBottom: "1px solid hsl(var(--border))",
        padding: "14px 16px",
        display: "flex", alignItems: "center", gap: "10px",
      }}>
        <button
          onClick={onClose}
          style={{
            background: "none", border: "none",
            color: "hsl(var(--muted-foreground))",
            cursor: "pointer", fontSize: "14px", fontWeight: 600,
            padding: "4px 8px", borderRadius: "8px",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          ← Back
        </button>
        <div>
          <h2 style={{
            fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 800,
            margin: 0, letterSpacing: "-0.01em", color: "hsl(var(--foreground))",
          }}>
            Pick a lesson
          </h2>
          <p style={{ margin: 0, fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
            3 options for your class — tap to open
          </p>
        </div>
      </div>
      <div style={{ padding: "16px", flex: 1 }}>
        {cards.map(({ lesson, badge, badgeColor, source }, i) => {
          const catStyle = categoryStyle(lesson.category);
          return (
            <button
              key={i}
              onClick={() => onPick(lesson, source)}
              style={{
                width: "100%", textAlign: "left",
                background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)",
                border: i === 0 ? "1.5px solid hsl(var(--primary) / 0.4)" : "1.5px solid hsl(var(--border))",
                borderRadius: "18px", padding: "16px",
                marginBottom: "12px", cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                display: "block",
                transition: "transform 0.12s ease",
                boxShadow: i === 0 ? "0 0 0 3px hsl(var(--primary) / 0.08)" : "none",
              }}
              onPointerDown={e => { e.currentTarget.style.transform = "scale(0.98)"; }}
              onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
              onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
            >
              {i === 0 && (
                <div style={{ height: "3px", background: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary)/0.3))", borderRadius: "18px 18px 0 0", margin: "-16px -16px 12px" }} />
              )}
              <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                <div style={{
                  width: "36px", height: "36px", borderRadius: "10px", flexShrink: 0,
                  background: catStyle.bg, display: "flex", alignItems: "center", justifyContent: "center",
                  marginTop: "2px",
                }}>
                  <span style={{ fontSize: "16px", fontWeight: 800, color: catStyle.text }}>
                    {(lesson.category ?? "?")[0]}
                  </span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{
                    display: "inline-block", fontSize: "13px", fontWeight: 700,
                    color: badgeColor, letterSpacing: "0.05em",
                    marginBottom: "5px",
                  }}>
                    {badge}
                  </span>
                  <h3 style={{
                    fontFamily: "var(--font-display)", fontSize: "17px", fontWeight: 800,
                    margin: "0 0 4px", color: "hsl(var(--foreground))", letterSpacing: "-0.01em", lineHeight: 1.2,
                  }}>
                    {lesson.title}
                  </h3>
                  <span style={{
                    display: "inline-block", fontSize: "13px", fontWeight: 700,
                    color: catStyle.text, background: catStyle.bg,
                    borderRadius: "6px", padding: "2px 7px", marginBottom: "7px",
                    letterSpacing: "0.05em", textTransform: "uppercase",
                  }}>
                    {lesson.category}
                  </span>
                  <p style={{
                    fontSize: "13px", color: "hsl(var(--muted-foreground))",
                    margin: 0, lineHeight: 1.4,
                  }}>
                    {lesson.learningOutcome}
                  </p>
                </div>
              </div>
              <div style={{
                marginTop: "12px", padding: "8px 12px",
                background: i === 0 ? "hsl(var(--primary) / 0.08)" : "hsl(var(--muted) / 0.5)",
                borderRadius: "10px",
                display: "flex", alignItems: "center", justifyContent: "center",
                gap: "6px",
              }}>
                <span style={{ fontSize: "13px", fontWeight: 700, color: i === 0 ? "hsl(var(--primary))" : "hsl(var(--foreground))" }}>
                  {i === 0 ? "Use this lesson →" : "Use this lesson →"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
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
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FactsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 1 7 7c0 2.5-1.3 4.6-3 6l-1 3H9l-1-3C6.3 13.6 5 11.5 5 9a7 7 0 0 1 7-7z" />
    </svg>
  );
}

function CaiusIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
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
  const { checkAndConsumeQuota, user, logout, refreshUser, session } = useAuth();
  const [tab, setTab] = useState<Tab>("home");
  const [activeLesson, setActiveLesson] = useState<ActiveLesson | null>(null);
  const [lessonVisible, setLessonVisible] = useState(false);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [pendingFilters, setPendingFilters] = useState<GenerateLessonBody | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem(ONBOARDING_KEY));
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showBenefits, setShowBenefits] = useState(false);
  const [benefitsIsNewUser, setBenefitsIsNewUser] = useState(false);
  const [showProNudge, setShowProNudge] = useState(false);
  const [proNudgeCount, setProNudgeCount] = useState(0);
  const [showSaveNudge, setShowSaveNudge] = useState(false);
  const [lessonChoices, setLessonChoices] = useState<LessonPickerData | null>(null);
  const [appCaiusMood, setAppCaiusMood] = useState<CaiusMood>("idle");
  const [showBreakRoom, setShowBreakRoom] = useState(false);
  const fadingIn = useFadeKey(tab);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("prepmergency_theme") === "dark");

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("prepmergency_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("prepmergency_theme", "light");
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareId = params.get("share");
    const autoprint = params.get("autoprint") === "1";
    if (shareId) {
      const id = parseInt(shareId);
      if (!isNaN(id)) {
        fetch(`${getApiBase()}/api/lessons/${id}`)
          .then(r => r.ok ? r.json() : null)
          .then(data => {
            if (data) {
              setActiveLesson({ lesson: data, source: "library" });
              if (autoprint) {
                setTimeout(() => window.print(), 1800);
              }
            }
          })
          .catch(() => {});
      }
    }
  }, []);

  const generateMutation = useGenerateLesson({
    mutation: {
      onSuccess: (data, variables) => {
        const alternatives = pickAlternatives(variables.data.classEnergy, data.title);
        setLessonChoices({
          aiLesson: data,
          alternatives,
          filters: variables.data,
        });
        refreshUser().then(() => {
          const stored = session?.user;
          if (stored && !stored.isPro) {
            const nextCount = stored.freeUsageCount + 1;
            if (shouldShowNudge(nextCount)) {
              setProNudgeCount(nextCount);
              setShowProNudge(true);
            }
          }
        });
      },
      onError: (err: unknown, variables) => {
        const errMsg = err instanceof Error ? err.message : "";
        if (errMsg.includes("quota_exceeded") || (err as { status?: number })?.status === 403) {
          setShowBenefits(true);
          setBenefitsIsNewUser(false);
          return;
        }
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
      onError: (err: unknown) => {
        const errMsg = err instanceof Error ? err.message : "";
        const isQuotaErr = errMsg.includes("quota_exceeded") || (err as { status?: number })?.status === 403;
        if (isQuotaErr) {
          const user = session?.user;
          if (user && !user.isPro) {
            if (user.hasSeenBenefits) {
              setShowUpgrade(true);
            } else {
              setBenefitsIsNewUser(false);
              setShowBenefits(true);
            }
          }
          return;
        }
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
    setLessonChoices(null);
    generateMutation.mutate({ data: filters });
  };

  const handlePickLesson = (lesson: LessonPlan, source: LessonSource) => {
    const filters = lessonChoices?.filters;
    setLessonChoices(null);
    setActiveLesson({ lesson, source, filters });
  };

  const handleRegenerateCalmer = () => {
    if (!activeLesson?.filters) return;
    const calmerFilters = { ...activeLesson.filters, classEnergy: "calm" as const };
    nextMutation.mutate({ data: calmerFilters });
  };

  const handleChaosMode = () => {
    setActiveLesson({ lesson: getRandomOfflineLesson(), source: "chaos" });
  };

  const handleEndLesson = () => {
    setShowBreakRoom(true);
  };

  const handleBreakRoomLeave = () => {
    setShowBreakRoom(false);
    setLessonVisible(false);
    setTimeout(() => setActiveLesson(null), 250);
  };

  const handleBreakRoomTryAnother = () => {
    setShowBreakRoom(false);
    handleNext();
  };

  const handleGenerateRequest = (filters: GenerateLessonBody) => {
    const result = checkAndConsumeQuota();
    if (result === "gate") {
      setPendingFilters(filters);
      setShowAuthGate(true);
    } else if (result === "benefits") {
      setPendingFilters(filters);
      setBenefitsIsNewUser(false);
      setShowBenefits(true);
    } else if (result === "upgrade") {
      setShowUpgrade(true);
    } else {
      doGenerate(filters);
    }
  };

  const handleAuthSuccess = (isNewUser?: boolean) => {
    setShowAuthGate(false);
    if (isNewUser) {
      setBenefitsIsNewUser(true);
      setShowBenefits(true);
      return;
    }
    if (pendingFilters) {
      const f = pendingFilters;
      setPendingFilters(null);
      doGenerate(f);
    }
  };

  const handleBenefitsClosed = () => {
    setShowBenefits(false);
    if (pendingFilters) {
      const f = pendingFilters;
      setPendingFilters(null);
      doGenerate(f);
    }
  };

  const handleBenefitsUpgrade = () => {
    setShowBenefits(false);
    setShowUpgrade(true);
  };

  const handleContinueFree = () => {
    refreshUser().then(() => {
      handleBenefitsClosed();
    });
  };

  const handleSavedSelect = (lesson: LessonPlan) => {
    setActiveLesson({ lesson, source: "saved" });
  };

  const handleClose = () => {
    setShowBreakRoom(false);
    setLessonVisible(false);
    setTimeout(() => setActiveLesson(null), 250);
  };

  const handleNext = () => {
    setShowBreakRoom(false);
    if (!activeLesson) return;
    if (activeLesson.source === "chaos") {
      setActiveLesson({ lesson: getRandomOfflineLesson(), source: "chaos" });
    } else if (activeLesson.source === "browse" && activeLesson.filters) {
      const result = checkAndConsumeQuota();
      if (result === "gate") {
        setPendingFilters(activeLesson.filters);
        setShowAuthGate(true);
      } else if (result === "benefits") {
        setBenefitsIsNewUser(false);
        setShowBenefits(true);
      } else if (result === "upgrade") {
        setShowUpgrade(true);
      } else {
        nextMutation.mutate({ data: activeLesson.filters });
      }
    }
  };

  const tabs: { id: Tab; label: string; Icon: React.FC }[] = [
    { id: "home", label: "Home", Icon: HomeIcon },
    { id: "browse", label: "Browse", Icon: BrowseIcon },
    { id: "library", label: "Library", Icon: LibraryIcon },
    { id: "community", label: "Community", Icon: CommunityIcon },
    { id: "caius", label: "Caius", Icon: CaiusIcon },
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

      <nav
        data-print-hide
        role="navigation"
        aria-label="Main navigation"
        style={{
          display: "flex",
          alignItems: "center",
          borderBottom: "1px solid hsl(var(--border))",
          backgroundColor: "hsl(var(--card))",
          flexShrink: 0,
          paddingTop: "env(safe-area-inset-top, 0px)",
          height: "calc(50px + env(safe-area-inset-top, 0px))",
          paddingLeft: "4px",
          paddingRight: "8px",
          gap: "2px",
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
                gap: "2px",
                padding: "0 2px",
                height: "42px",
                border: "none",
                background: "none",
                cursor: "pointer",
                color: active ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                transition: "color 0.15s",
                WebkitTapHighlightColor: "transparent",
                position: "relative",
              }}
            >
              <Icon />
              {active && (
                <span style={{
                  position: "absolute",
                  bottom: "4px",
                  width: "4px", height: "4px",
                  borderRadius: "50%",
                  background: "hsl(var(--primary))",
                }} />
              )}
            </button>
          );
        })}

        {/* Theme toggle + avatar — compact, right-aligned */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0, marginLeft: "4px" }}>
          <button
            onClick={toggleTheme}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            style={{
              width: "30px", height: "30px",
              borderRadius: "50%",
              backgroundColor: "transparent",
              border: "none",
              color: "hsl(var(--muted-foreground))",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
              padding: 0,
            }}
          >
            {darkMode ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
          {initials ? (
            <div
              title={`${user!.name} — tap to sign out`}
              onClick={logout}
              style={{
                width: "28px", height: "28px",
                borderRadius: "50%",
                backgroundColor: "hsl(var(--primary))",
                color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "11px", fontWeight: 700,
                cursor: "pointer", letterSpacing: "0.05em",
                WebkitTapHighlightColor: "transparent", flexShrink: 0,
              }}
              role="button"
              aria-label={`Signed in as ${user!.name}. Tap to sign out.`}
            >
              {initials}
            </div>
          ) : null}
        </div>
      </nav>

      <div style={{ flex: 1, overflowY: "auto", position: "relative" }}>
        {isGenerating ? (
          <GeneratingScreen />
        ) : lessonChoices ? (
          <LessonPickerScreen
            data={lessonChoices}
            onPick={handlePickLesson}
            onClose={() => setLessonChoices(null)}
          />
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
                onWatchVideo={() => { window.location.href = window.location.pathname.replace(/\/$/, "") + "/video"; }}
                onQuiz={() => setTab("quiz")}
                onMissions={() => setTab("missions")}
                onFacts={() => setTab("facts")}
                onCaius={() => setTab("caius")}
                externalMood={appCaiusMood}
                onMoodReset={() => setAppCaiusMood("idle")}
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
            {tab === "facts" && <FunFacts />}
            {tab === "caius" && (
              <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <CaiusChat variant="full" />
              </div>
            )}
          </div>
        )}
      </div>

      {activeLesson && appCaiusMood !== "idle" && (
        <div
          style={{
            position: "absolute",
            top: "58px",
            right: "14px",
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            gap: "7px",
            background: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "20px",
            padding: "5px 10px 5px 6px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.12)",
            pointerEvents: "none",
            animation: "caiusBadgePop 0.2s ease",
          }}
        >
          <style>{`@keyframes caiusBadgePop { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }`}</style>
          <img
            src={`${import.meta.env.BASE_URL}${
              appCaiusMood === "thinking" ? "caius-thinking.png"
              : appCaiusMood === "happy" ? "caius-happy.png"
              : appCaiusMood === "thankyou" ? "caius-pointing.png"
              : "caius-happy.png"
            }`}
            alt="Caius"
            style={{ width: "26px", height: "26px", borderRadius: "50%", objectFit: "cover", objectPosition: "center 10%" }}
          />
          <span style={{ fontSize: "12px", fontWeight: 600, color: "hsl(var(--foreground))", whiteSpace: "nowrap" }}>
            {appCaiusMood === "thinking" ? "On it…"
              : appCaiusMood === "happy" ? "Got it!"
              : appCaiusMood === "thankyou" ? "There you go!"
              : ""}
          </span>
        </div>
      )}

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
          {!showBreakRoom && (
            <LessonCard
              lesson={activeLesson.lesson}
              source={activeLesson.source}
              dbSource={activeLesson.dbSource}
              onClose={handleClose}
              onNext={handleNext}
              nextLoading={nextMutation.isPending}
              onRegenerateCalmer={activeLesson.source === "browse" && activeLesson.filters ? handleRegenerateCalmer : undefined}
              onSave={!user?.isPro ? () => {
                if (shouldShowSaveNudge()) setShowSaveNudge(true);
              } : undefined}
              onEndLesson={handleEndLesson}
              onMoodChange={(mood) => {
                setAppCaiusMood(mood);
                if (mood === "happy") {
                  setTimeout(() => setAppCaiusMood("idle"), 4000);
                }
              }}
            />
          )}
          {showBreakRoom && (
            <BreakRoom
              lesson={activeLesson.lesson}
              onTryAnother={handleBreakRoomTryAnother}
              onHome={handleBreakRoomLeave}
              onUpgrade={() => { setShowBreakRoom(false); setShowUpgrade(true); }}
              onSignIn={() => { setShowBreakRoom(false); setShowAuthGate(true); }}
            />
          )}
        </div>
      )}

      {showAuthGate && (
        <AuthGate
          onSuccess={handleAuthSuccess}
          onDismiss={pendingFilters ? undefined : () => setShowAuthGate(false)}
          trigger={pendingFilters ? "quota" : "voluntary"}
        />
      )}

      {showBenefits && session?.token && (
        <Benefits
          token={session.token}
          isNewUser={benefitsIsNewUser}
          onUpgrade={handleBenefitsUpgrade}
          onContinueFree={handleContinueFree}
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

      {showProNudge && (
        <ProNudge
          lessonCount={proNudgeCount}
          onUpgrade={() => { setShowProNudge(false); setShowUpgrade(true); }}
          onDismiss={() => setShowProNudge(false)}
        />
      )}

      {showSaveNudge && (
        <SaveNudge
          onUpgrade={() => { setShowSaveNudge(false); setShowUpgrade(true); }}
          onDismiss={() => setShowSaveNudge(false)}
        />
      )}

    </div>
  );
}

function App() {
  const path = window.location.pathname;
  const isVideoRoute = path.endsWith("/video") || path.endsWith("/video/");
  const isJoinRoute = path.endsWith("/join") || path.endsWith("/join/");
  const isDocsRoute = path.endsWith("/docs") || path.endsWith("/docs/");
  const isScriptRoute = path.endsWith("/script") || path.endsWith("/script/");
  const isLegalRoute = path.endsWith("/legal") || path.endsWith("/legal/");
  const isAboutRoute = path.endsWith("/about") || path.endsWith("/about/");
  if (isVideoRoute) return <ExplainerVideo />;
  if (isJoinRoute) return <JoinPage />;
  if (isDocsRoute) return <Docs />;
  if (isScriptRoute) return <Script />;
  if (isLegalRoute) return <Legal />;
  if (isAboutRoute) return <About />;
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
