import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getAnonymousUsage, FREE_LESSON_LIMIT } from "@/lib/auth";
import VoiceEmergency from "@/components/VoiceEmergency";
import TestimonialTicker from "@/components/TestimonialTicker";
import ShareRow from "@/components/ShareRow";
import AppRating from "@/components/AppRating";
import ReferralCard from "@/components/ReferralCard";
import RescueOverlay from "@/components/RescueOverlay";
import MascotSlot from "@/components/MascotSlot";
import type { StandardMission } from "@/lib/missions-library";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const WAITLIST_LS_KEY = "prepmergency_waitlist_email";

interface HomeProps {
  onChaosMode: () => void;
  onBrowse: () => void;
  onSignIn: () => void;
  isLoggedIn: boolean;
  onVoiceMission?: (mission: StandardMission) => void;
  onShowOnboarding?: () => void;
  onUpgrade?: () => void;
  onWatchVideo?: () => void;
  onQuiz?: () => void;
  onMissions?: () => void;
  onFacts?: () => void;
}

const HOW_IT_WORKS = [
  { step: "1", label: "AI generates" },
  { step: "2", label: "Pick a mission" },
  { step: "3", label: "Teach instantly" },
];

const PAIN_BULLETS = [
  { text: "Class starts in 2 minutes. No lesson. No plan." },
  { text: "Nothing printed. Projector's dead. Kids are waiting." },
  { text: "One tap. 60 seconds. Full lesson, zero prep." },
];

const TEACHER_TIPS = [
  "Give learners a role before you give them a task — they engage better when they know who they are.",
  "Silence is a tool. Wait 10 seconds after asking a question before accepting answers.",
  "Pair the most talkative learner with the quietest. Collaboration changes both of them.",
  "When a class is chaotic, lower your voice — don't raise it. It forces them to listen.",
  "Start every lesson with a 60-second hook. If the first minute loses them, the rest doesn't matter.",
  "Praise the process, not the result. 'I like how you approached that problem' beats 'Well done.'",
  "When in doubt, give them a job: timekeeper, scribe, presenter. Idle hands cause trouble.",
  "Name three learners who are doing the right thing — the rest will follow within 30 seconds.",
  "Write the learning goal on the board. Learners who know why they're doing something work harder.",
  "End every lesson with learners writing one sentence they'll remember. It cements learning instantly.",
];

const PWA_DISMISSED_KEY = "prepmergency_pwa_dismissed";

export default function Home({ onChaosMode, onBrowse, onSignIn, isLoggedIn, onVoiceMission, onShowOnboarding, onUpgrade, onWatchVideo, onQuiz, onMissions, onFacts }: HomeProps) {
  const { user } = useAuth();
  const usageCount = getAnonymousUsage();
  const lessonsLeft = Math.max(0, FREE_LESSON_LIMIT - usageCount);
  const panicRef = useRef<HTMLButtonElement>(null);
  const [lessonsGenerated, setLessonsGenerated] = useState<number | null>(null);
  const [salesCount, setSalesCount] = useState<number>(0);
  const [teacherCount, setTeacherCount] = useState<number | null>(null);
  const savedEmail = localStorage.getItem(WAITLIST_LS_KEY);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistState, setWaitlistState] = useState<"idle" | "loading" | "done" | "error">(
    savedEmail ? "done" : "idle"
  );
  const [waitlistCount, setWaitlistCount] = useState<number | null>(null);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const [pwaDismissed, setPwaDismissed] = useState(() => {
    try { return localStorage.getItem(PWA_DISMISSED_KEY) === "1"; } catch { return false; }
  });
  const [hasScrolled, setHasScrolled] = useState(false);
  const [rescueMode, setRescueMode] = useState<"idle" | "amber" | "green" | "overlay">("idle");
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const encourageVideoRef = useRef<HTMLVideoElement>(null);
  const todaysTip = TEACHER_TIPS[Math.floor(Date.now() / 86400000) % TEACHER_TIPS.length];

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const onScroll = () => { if (el.scrollTop > 40) setHasScrolled(true); };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (panicRef.current) {
      panicRef.current.style.animationPlayState = "running";
    }
    fetch(`${API_BASE}/api/stats`)
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (d?.lessonsGenerated != null) setLessonsGenerated(d.lessonsGenerated);
        if (d?.waitlistCount != null) setWaitlistCount(d.waitlistCount);
        if (d?.salesCount != null) setSalesCount(d.salesCount);
        if (d?.teacherCount != null && d.teacherCount > 0) setTeacherCount(d.teacherCount);
      })
      .catch(() => {});
  }, []);

  const handleWaitlistSubmit = async () => {
    if (!waitlistEmail.trim()) return;
    setWaitlistState("loading");
    try {
      const res = await fetch(`${API_BASE}/api/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: waitlistEmail.trim(), source: "home" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem(WAITLIST_LS_KEY, waitlistEmail.trim());
        if (data.waitlistCount != null) setWaitlistCount(data.waitlistCount);
        setWaitlistState("done");
      } else {
        setWaitlistState("error");
      }
    } catch {
      setWaitlistState("error");
    }
  };

  const totalTeachers = teacherCount ?? ((waitlistCount ?? 0) > 0 ? waitlistCount! : null);

  return (
    <div
      ref={scrollContainerRef}
      style={{
        minHeight: "calc(100dvh - 56px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "0 20px 100px",
        position: "relative",
        overflow: "auto",
      }}
    >
      <style>{`
        @keyframes pmFadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes panicGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255,60,0,0.55), 0 0 0 0 rgba(255,60,0,0.25), 0 8px 40px rgba(255,60,0,0.3); }
          50% { box-shadow: 0 0 0 14px rgba(255,60,0,0), 0 0 0 28px rgba(255,60,0,0), 0 8px 40px rgba(255,60,0,0.3); }
        }
        @keyframes rescueGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.55), 0 0 0 0 rgba(34,197,94,0.25), 0 8px 40px rgba(34,197,94,0.4); }
          50% { box-shadow: 0 0 0 14px rgba(34,197,94,0), 0 0 0 28px rgba(34,197,94,0), 0 8px 40px rgba(34,197,94,0.4); }
        }
        .pm-anim { opacity: 0; animation: pmFadeUp 0.45s ease forwards; }
      `}</style>

      {/* Ambient glow */}
      <div style={{
        position: "fixed",
        top: "10px", left: "50%",
        transform: "translateX(-50%)",
        width: "400px", height: "400px",
        borderRadius: "50%",
        background: "radial-gradient(ellipse, hsl(var(--primary)/0.14) 0%, transparent 70%)",
        pointerEvents: "none",
        zIndex: 0,
      }} />

      {/* PWA Install Banner — only shown after user scrolls past hero */}
      {hasScrolled && installPrompt && !pwaDismissed && (
        <div className="pm-anim" style={{
          position: "fixed",
          top: "8px",
          left: "12px",
          right: "12px",
          background: "hsl(var(--card))",
          border: "1px solid hsl(var(--primary) / 0.3)",
          borderRadius: "14px",
          padding: "10px 12px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          zIndex: 20,
          boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "hsl(var(--foreground))" }}>
              Add to your home screen
            </p>
            <p style={{ margin: 0, fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
              One tap — works offline for instant lessons
            </p>
          </div>
          <button
            onClick={async () => {
              const prompt = installPrompt as any;
              if (prompt?.prompt) {
                await prompt.prompt();
                setInstallPrompt(null);
              }
            }}
            style={{
              padding: "5px 12px",
              borderRadius: "8px",
              border: "none",
              background: "hsl(var(--primary))",
              color: "#fff",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              flexShrink: 0,
              WebkitTapHighlightColor: "transparent",
            }}
          >
            Install
          </button>
          <button
            onClick={() => {
              setPwaDismissed(true);
              try { localStorage.setItem(PWA_DISMISSED_KEY, "1"); } catch {}
            }}
            style={{
              background: "none",
              border: "none",
              color: "hsl(var(--muted-foreground))",
              fontSize: "16px",
              cursor: "pointer",
              padding: "4px",
              flexShrink: 0,
              WebkitTapHighlightColor: "transparent",
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* ABOVE THE FOLD — single container forces stats below viewport  */}
      {/* hero · panic button · or divider · browse CTA — nothing else  */}
      {/* ════════════════════════════════════════════════════════════════ */}
      <div style={{
        minHeight: "calc(100dvh - 56px - env(safe-area-inset-bottom, 0px))",
        width: "100%", maxWidth: "var(--pm-container-width)",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        paddingTop: "24px",
        paddingBottom: "20px",
        zIndex: 1,
      }}>

        {/* ═══ HERO BANNER ═══ */}
        {/* Owner: drop your hero image in here — this slot is ready */}
        <div className="pm-anim" style={{
          animationDelay: "0ms",
          width: "100%",
          marginBottom: "24px",
        }}>
          <div style={{
            width: "100%",
            borderRadius: "20px",
            background: "linear-gradient(135deg, hsl(var(--primary)/0.10) 0%, hsl(38 95% 55%/0.08) 100%)",
            border: "1.5px solid hsl(var(--primary)/0.15)",
            boxShadow: "0 4px 20px hsl(24 30% 50% / 0.10)",
            padding: "28px 20px 24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}>
            {/* Caius Dent — mascot hero portrait */}
            <div style={{ marginBottom: "8px" }}>
              <MascotSlot mood="idle" size={110} />
            </div>

            {/* Greeting line */}
            <p style={{
              margin: "0 0 4px",
              fontSize: "14px",
              fontWeight: 600,
              color: "hsl(var(--muted-foreground))",
              letterSpacing: "0.01em",
            }}>
              Hi, I'm Caius. Let's get you sorted.
            </p>

            {/* Main headline */}
            <h1 style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(22px, 5.5vw, 28px)",
              fontWeight: 900,
              lineHeight: 1.2,
              letterSpacing: "-0.03em",
              margin: "0 0 10px",
              color: "hsl(var(--foreground))",
            }}>
              Your lesson. <span style={{ color: "hsl(var(--primary))" }}>60 seconds.</span><br />
              No prep needed.
            </h1>

            {/* Supporting sentence */}
            <p style={{
              fontSize: "clamp(14px, 3.8vw, 16px)",
              lineHeight: 1.5,
              margin: 0,
              color: "hsl(var(--muted-foreground))",
              fontWeight: 500,
            }}>
              Tap the button — a full lesson plan arrives before your class sits down.
            </p>
          </div>
        </div>

        {/* ═══ PANIC BUTTON ═══ */}
        <div className="pm-anim" style={{ animationDelay: "120ms", marginBottom: "28px", width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <button
            ref={panicRef}
            onClick={() => {
              if (rescueMode !== "idle") return;
              setRescueMode("amber");
              setTimeout(() => setRescueMode("green"), 600);
              setTimeout(() => setRescueMode("overlay"), 1200);
            }}
            disabled={rescueMode !== "idle"}
            style={{
              width: "172px",
              height: "172px",
              borderRadius: "50%",
              border: rescueMode === "green" || rescueMode === "overlay"
                ? "3px solid rgba(34,197,94,0.5)"
                : rescueMode === "amber"
                  ? "3px solid rgba(251,191,36,0.5)"
                  : "3px solid hsl(18 100% 62% / 0.5)",
              background: rescueMode === "green" || rescueMode === "overlay"
                ? "linear-gradient(145deg, #22c55e 0%, #15803d 100%)"
                : rescueMode === "amber"
                  ? "linear-gradient(145deg, hsl(38 100% 60%) 0%, hsl(28 100% 48%) 100%)"
                  : "linear-gradient(145deg, hsl(16 100% 62%) 0%, hsl(4 100% 44%) 100%)",
              color: "#fff",
              cursor: rescueMode !== "idle" ? "default" : "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              animation: rescueMode === "green" || rescueMode === "overlay"
                ? "rescueGlow 2.4s ease-in-out infinite"
                : "panicGlow 2.4s ease-in-out infinite",
              WebkitTapHighlightColor: "transparent",
              transition: "background 0.6s ease, border-color 0.6s ease, transform 0.15s ease",
              userSelect: "none",
              flexShrink: 0,
            }}
            onPointerDown={e => { if (rescueMode === "idle") e.currentTarget.style.transform = "scale(0.94)"; }}
            onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
            onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
            aria-label={rescueMode !== "idle" ? "On the way…" : "I need a lesson NOW"}
          >
            <span style={{
              fontSize: "52px",
              lineHeight: 1,
              transition: "transform 0.4s ease",
              transform: rescueMode !== "idle" ? "scale(1.12)" : "scale(1)",
              display: "block",
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </span>
            <span style={{
              fontFamily: "var(--font-display)",
              fontSize: "13px",
              fontWeight: 900,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              textAlign: "center",
              lineHeight: 1.2,
              maxWidth: "110px",
              transition: "opacity 0.3s ease",
            }}>
              {rescueMode !== "idle" ? "On the way…" : "Lesson NOW"}
            </span>
          </button>

        </div>

        {/* Rescue overlay — sits outside the above-fold container so it covers everything */}
        <RescueOverlay
          visible={rescueMode === "overlay"}
          onDone={() => {
            setRescueMode("idle");
            onChaosMode();
          }}
        />

        {/* ═══ OR DIVIDER ═══ */}
        <div className="pm-anim" style={{
          animationDelay: "200ms",
          display: "flex", alignItems: "center", gap: "12px",
          width: "100%",
          marginBottom: "12px",
        }}>
          <div style={{ flex: 1, height: "1px", background: "linear-gradient(to right, transparent, hsl(var(--border)))" }} />
          <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", fontWeight: 500 }}>or</span>
          <div style={{ flex: 1, height: "1px", background: "linear-gradient(to left, transparent, hsl(var(--border)))" }} />
        </div>

        {/* ═══ SECONDARY CTA ═══ */}
        <div className="pm-anim" style={{ animationDelay: "260ms", width: "100%" }}>
          <button
            onClick={onBrowse}
            style={{
              width: "100%", height: "52px",
              borderRadius: "999px",
              border: "1.5px solid hsl(var(--card-border))",
              background: "hsl(var(--card))",
              color: "hsl(var(--foreground))",
              fontSize: "clamp(15px, 4vw, 17px)", fontWeight: 600,
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              gap: "8px",
              transition: "transform 0.12s ease, border-color 0.15s ease, box-shadow 0.15s ease",
              WebkitTapHighlightColor: "transparent",
              boxShadow: "0 2px 8px hsl(24 30% 50% / 0.10)",
            }}
            onPointerDown={e => { e.currentTarget.style.transform = "scale(0.98)"; e.currentTarget.style.borderColor = "hsl(var(--primary)/0.4)"; }}
            onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "hsl(var(--card-border))"; }}
            onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "hsl(var(--card-border))"; }}
          >
            Let me choose my situation
            <span style={{ color: "hsl(var(--primary))", fontWeight: 700 }}>→</span>
          </button>
        </div>

      </div>{/* end above-fold container */}

      {/* ════════════════════════════════════════════════════ */}
      {/* BELOW THE FOLD — scroll to discover                 */}
      {/* Order: stats → voice → how it works → feature tiles */}
      {/*        → quota → pain → tip → waitlist → community  */}
      {/* ════════════════════════════════════════════════════ */}

      {/* ═══ SOCIAL PROOF — stats badges ═══ */}
      <div className="pm-anim" style={{
        animationDelay: "320ms",
        display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px",
        width: "100%", maxWidth: "var(--pm-container-width)",
        marginTop: "20px", marginBottom: "16px", zIndex: 1,
      }}>
        {lessonsGenerated !== null && (
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "5px",
            backgroundColor: "hsl(var(--primary)/0.12)",
            border: "1px solid hsl(var(--primary)/0.2)",
            borderRadius: "20px", padding: "4px 11px",
          }}>
            <span style={{ fontSize: "13px", fontWeight: 700, color: "hsl(var(--primary))", letterSpacing: "0.02em" }}>
              {lessonsGenerated > 0
                ? `${lessonsGenerated.toLocaleString()} lessons generated`
                : "Free to use now — sign up anytime to save your lessons"}
            </span>
          </div>
        )}
        
      </div>

      {/* ═══ VOICE EMERGENCY ═══ */}
      <div className="pm-anim" style={{ animationDelay: "360ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "16px", zIndex: 1 }}>
        <VoiceEmergency onVoiceMission={onVoiceMission} compact />
      </div>

      {/* ═══ CAIUS VIDEO — encouragement card ═══ */}
      <div className="pm-anim" style={{ animationDelay: "380ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "16px", zIndex: 1 }}>
        <div
          onClick={() => {
            const v = encourageVideoRef.current;
            if (!v) return;
            if (videoPlaying) {
              v.pause();
              setVideoPlaying(false);
            } else {
              v.muted = videoMuted;
              v.play().then(() => setVideoPlaying(true)).catch(() => {});
            }
          }}
          style={{
            borderRadius: "14px",
            overflow: "hidden",
            background: "hsl(var(--card))",
            boxShadow: "0 2px 12px hsl(24 30% 50% / 0.10)",
            position: "relative",
            cursor: "pointer",
            maxWidth: "360px",
            margin: "0 auto",
          }}
        >
          <video
            ref={encourageVideoRef}
            src={`${import.meta.env.BASE_URL}caius-encouragement.mp4`}
            playsInline
            muted={videoMuted}
            onEnded={() => setVideoPlaying(false)}
            style={{ width: "100%", display: "block" }}
          />
          {/* Play / pause overlay */}
          {!videoPlaying && (
            <div style={{
              position: "absolute", inset: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(0,0,0,0.22)",
            }}>
              <div style={{
                width: "50px", height: "50px", borderRadius: "50%",
                background: "rgba(255,255,255,0.92)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 2px 12px rgba(0,0,0,0.22)",
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="hsl(var(--primary))">
                  <polygon points="5,3 19,12 5,21" />
                </svg>
              </div>
            </div>
          )}
          {/* Label strip */}
          <div style={{
            position: "absolute", bottom: "8px", left: "10px",
            display: "flex", alignItems: "center", gap: "6px",
          }}>
            <img
              src={`${import.meta.env.BASE_URL}caius-happy.png`}
              alt="Caius"
              style={{ width: "24px", height: "24px", borderRadius: "50%", objectFit: "cover", objectPosition: "center 10%", border: "1.5px solid rgba(255,255,255,0.7)" }}
            />
            <span style={{ fontSize: "11px", fontWeight: 700, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,0.55)", letterSpacing: "0.02em" }}>
              Caius Dent
            </span>
            {!videoPlaying && (
              <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.75)", textShadow: "0 1px 4px rgba(0,0,0,0.55)" }}>· tap to play</span>
            )}
          </div>
          {/* Mute toggle — only visible when playing */}
          {videoPlaying && (
            <button
              onClick={e => {
                e.stopPropagation();
                const newMuted = !videoMuted;
                setVideoMuted(newMuted);
                if (encourageVideoRef.current) encourageVideoRef.current.muted = newMuted;
              }}
              style={{
                position: "absolute", bottom: "8px", right: "8px",
                background: "rgba(0,0,0,0.5)", border: "none", borderRadius: "50%",
                width: "32px", height: "32px",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", WebkitTapHighlightColor: "transparent",
                color: "#fff", fontSize: "13px",
              }}
              aria-label={videoMuted ? "Unmute" : "Mute"}
            >
              {videoMuted ? "🔇" : "🔊"}
            </button>
          )}
        </div>
      </div>

      {/* ═══ HOW IT WORKS ═══ */}
      <div className="pm-anim" style={{ animationDelay: "400ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "16px", zIndex: 1 }}>
        <p style={{
          margin: "0 0 8px", fontSize: "13px", fontWeight: 700,
          color: "hsl(var(--muted-foreground))", letterSpacing: "0.08em",
          textTransform: "uppercase", textAlign: "center",
        }}>
          How it works
        </p>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "hsl(var(--card))",
          boxShadow: "0 2px 8px hsl(24 30% 50% / 0.08)",
          borderRadius: "999px", padding: "10px 0",
        }}>
          {HOW_IT_WORKS.map((step, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "0 16px" }}>
                <span style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  width: "22px", height: "22px", borderRadius: "50%",
                  background: "hsl(var(--primary)/0.15)",
                  color: "hsl(var(--primary))",
                  fontSize: "12px", fontWeight: 800, lineHeight: 1,
                }}>{step.step}</span>
                <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 600, marginTop: "4px", letterSpacing: "0.02em" }}>{step.label}</span>
              </div>
              {i < HOW_IT_WORKS.length - 1 && (
                <span style={{ color: "hsl(var(--border))", fontSize: "16px", opacity: 0.7 }}>›</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ═══ FEATURE TILES — Quiz / Missions / Facts ═══ */}
      {(onQuiz || onMissions || onFacts) && (
        <div className="pm-anim" style={{ animationDelay: "440ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "16px", zIndex: 1 }}>
          <p style={{
            margin: "0 0 8px", fontSize: "13px", fontWeight: 700,
            color: "hsl(var(--muted-foreground))", letterSpacing: "0.08em",
            textTransform: "uppercase", textAlign: "center",
          }}>
            More tools
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
            {onQuiz && (
              <button onClick={onQuiz} style={{
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                gap: "5px", padding: "14px 6px",
                borderRadius: "14px", border: "1px solid hsl(var(--border))",
                background: "hsl(var(--card))", cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                transition: "transform 0.12s",
              }}
                onPointerDown={e => { e.currentTarget.style.transform = "scale(0.96)"; }}
                onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
                onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2a2.5 2.5 0 0 1 5 0v2a2.5 2.5 0 0 1-5 0V2z"/><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-1v5a4 4 0 0 1-8 0v-5H6a2 2 0 0 1-2-2V7z"/></svg>
                <span style={{ fontSize: "14px", fontWeight: 700, color: "hsl(var(--foreground))" }}>Quiz</span>
                <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", lineHeight: 1.3, textAlign: "center" }}>Test your knowledge</span>
              </button>
            )}
            {onMissions && (
              <button onClick={onMissions} style={{
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                gap: "5px", padding: "14px 6px",
                borderRadius: "14px", border: "1px solid hsl(var(--border))",
                background: "hsl(var(--card))", cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                transition: "transform 0.12s",
              }}
                onPointerDown={e => { e.currentTarget.style.transform = "scale(0.96)"; }}
                onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
                onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                <span style={{ fontSize: "14px", fontWeight: 700, color: "hsl(var(--foreground))" }}>Missions</span>
                <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", lineHeight: 1.3, textAlign: "center" }}>Daily teacher goals</span>
              </button>
            )}
            {onFacts && (
              <button onClick={onFacts} style={{
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                gap: "5px", padding: "14px 6px",
                borderRadius: "14px", border: "1px solid hsl(var(--border))",
                background: "hsl(var(--card))", cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                transition: "transform 0.12s",
              }}
                onPointerDown={e => { e.currentTarget.style.transform = "scale(0.96)"; }}
                onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
                onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>
                <span style={{ fontSize: "14px", fontWeight: 700, color: "hsl(var(--foreground))" }}>Fun Facts</span>
                <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", lineHeight: 1.3, textAlign: "center" }}>Spark curiosity</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ═══ QUOTA / AUTH CARD ═══ */}
      <div className="pm-anim" style={{ animationDelay: "480ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "20px", zIndex: 1 }}>
        {!isLoggedIn ? (() => {
          const used = usageCount;
          const total = FREE_LESSON_LIMIT;
          const left = lessonsLeft;
          const pct = Math.round((used / total) * 100);
          const isLow = left <= 2 && left > 0;
          const isEmpty = left === 0;
          const borderColor = isEmpty ? "#ef4444" : isLow ? "#f59e0b" : "hsl(var(--border))";
          const accent = isEmpty ? "#ef4444" : isLow ? "#f59e0b" : "hsl(var(--primary))";
          const barFill = isEmpty ? "#ef4444" : isLow ? "#f59e0b" : "hsl(var(--primary))";
          return (
            <div style={{
              background: "hsl(var(--card))",
              border: `1.5px solid ${borderColor}`,
              borderRadius: "16px",
              padding: "16px",
            }}>
              {/* Usage header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                <span style={{ fontSize: "14px", fontWeight: 700, color: accent }}>
                  {isEmpty ? "All free lessons used" : isLow ? `${left} free lesson${left === 1 ? "" : "s"} left` : `${left} of ${total} free lessons remaining`}
                </span>
                <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>
                  {used}/{total} used
                </span>
              </div>
              {/* Progress bar */}
              <div style={{
                height: "6px", borderRadius: "4px",
                backgroundColor: "hsl(var(--muted))",
                marginBottom: "14px", overflow: "hidden",
              }}>
                <div style={{
                  height: "100%", borderRadius: "4px",
                  width: `${Math.max(pct, used > 0 ? 8 : 0)}%`,
                  backgroundColor: barFill,
                  transition: "width 0.4s ease",
                }} />
              </div>
              {/* Primary CTA */}
              <button
                onClick={onSignIn}
                style={{
                  width: "100%", minHeight: "50px",
                  borderRadius: "12px", border: "none",
                  background: `linear-gradient(135deg, ${accent}, ${isEmpty ? "#b91c1c" : isLow ? "#d97706" : "hsl(var(--primary)/0.8)"})`,
                  color: "#fff",
                  fontSize: "15px", fontWeight: 800,
                  cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                  WebkitTapHighlightColor: "transparent",
                  boxShadow: `0 4px 14px ${accent}40`,
                  letterSpacing: "0.01em",
                  marginBottom: "10px",
                }}
              >
                {isEmpty
                  ? "Create free account — keep going →"
                  : used === 0
                  ? "Create free account — get 10 bonus lessons →"
                  : "Sign up free — save your lessons →"}
              </button>
              {/* Secondary link */}
              <p style={{ textAlign: "center", margin: 0 }}>
                <button
                  onClick={onSignIn}
                  style={{
                    background: "none", border: "none",
                    color: "hsl(var(--muted-foreground))", fontSize: "13px",
                    cursor: "pointer", textDecoration: "underline",
                    WebkitTapHighlightColor: "transparent",
                  }}
                >
                  Already have an account? Sign in
                </button>
              </p>
              {/* Membership note */}
              <p style={{ textAlign: "center", margin: "8px 0 0", fontSize: "12px", color: "hsl(var(--muted-foreground))", opacity: 0.7 }}>
                Free account · 10 bonus lessons · upgrade anytime from R79/month
              </p>
            </div>
          );
        })() : user ? (
          <div style={{
            background: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "14px",
            padding: "12px 16px",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{
                  width: "28px", height: "28px", borderRadius: "50%",
                  backgroundColor: "hsl(var(--primary)/0.2)", color: "hsl(var(--primary))",
                  fontSize: "12px", fontWeight: 700,
                  display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  {user.name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2)}
                </span>
                <span style={{ fontSize: "14px", fontWeight: 600, color: "hsl(var(--foreground))" }}>
                  {user.name}
                </span>
              </div>
              {user.isPro ? (
                <span style={{
                  fontSize: "13px", fontWeight: 700, color: "#f59e0b",
                  background: "rgba(245,158,11,0.12)", borderRadius: "8px",
                  padding: "3px 10px",
                }}>
                  PRO
                </span>
              ) : (
                <button
                  onClick={onUpgrade}
                  style={{
                    background: "hsl(var(--primary))", border: "none",
                    color: "#fff", fontSize: "13px", fontWeight: 700,
                    borderRadius: "8px", padding: "4px 12px", minHeight: "32px",
                    cursor: "pointer", WebkitTapHighlightColor: "transparent",
                  }}
                >
                  Upgrade
                </button>
              )}
            </div>
            {!user.isPro && (() => {
              const total = 5 + (user.bonusCredits ?? 0);
              const used = user.freeUsageCount ?? 0;
              const left = Math.max(0, total - used);
              const pct = Math.round((used / total) * 100);
              const isLow = left <= 2 && left > 0;
              const isEmpty = left === 0;
              return (
                <div style={{ marginTop: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                    <span style={{ fontSize: "12px", color: isEmpty ? "#ef4444" : isLow ? "#f59e0b" : "hsl(var(--muted-foreground))" }}>
                      {isEmpty ? "All lessons used — upgrade for more" : `${left} free lesson${left === 1 ? "" : "s"} left`}
                    </span>
                    <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>{used}/{total}</span>
                  </div>
                  <div style={{ height: "5px", borderRadius: "3px", backgroundColor: "hsl(var(--muted))", overflow: "hidden" }}>
                    <div style={{
                      height: "100%", borderRadius: "3px",
                      width: `${Math.max(pct, used > 0 ? 8 : 0)}%`,
                      backgroundColor: isEmpty ? "#ef4444" : isLow ? "#f59e0b" : "hsl(var(--primary))",
                    }} />
                  </div>
                </div>
              );
            })()}
          </div>
        ) : null}
      </div>

      {/* ═══ WHY TEACHERS LOVE IT ═══ */}
      <div className="pm-anim" style={{ animationDelay: "520ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "16px", zIndex: 1 }}>
        <p style={{
          margin: "0 0 8px", fontSize: "13px", fontWeight: 700,
          color: "hsl(var(--muted-foreground))", letterSpacing: "0.08em",
          textTransform: "uppercase", textAlign: "center",
        }}>
          Built for real classroom emergencies
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {PAIN_BULLETS.map((b, i) => (
            <div key={i} style={{
              background: "hsl(var(--card))",
              boxShadow: "0 2px 8px hsl(24 30% 50% / 0.08)",
              borderRadius: "14px", padding: "12px 14px",
            }}>
              <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", lineHeight: "20px" }}>{b.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ TEACHER TIP OF THE DAY ═══ */}
      <div className="pm-anim" style={{ animationDelay: "540ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "16px", zIndex: 1 }}>
        <div style={{
          background: "hsl(var(--card))",
          boxShadow: "0 2px 10px hsl(24 30% 50% / 0.10)",
          borderRadius: "16px",
          padding: "16px 18px",
          textAlign: "left",
        }}>
          <p style={{
            margin: "0 0 6px",
            fontSize: "13px",
            fontWeight: 700,
            color: "hsl(var(--primary))",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}>
            Teacher Tip of the Day
          </p>
          <p style={{
            margin: 0,
            fontSize: "14px",
            color: "hsl(var(--foreground))",
            lineHeight: 1.6,
            fontStyle: "italic",
          }}>
            "{todaysTip}"
          </p>
        </div>
      </div>

      {/* ═══ WAITLIST (non-logged in) ═══ */}
      {!isLoggedIn && (
        <div className="pm-anim" style={{ animationDelay: "560ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "16px", zIndex: 1 }}>
          <div style={{
            background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(var(--card-gradient-to)) 100%)",
            border: "1px solid hsl(var(--primary)/0.25)",
            borderRadius: "16px",
            padding: "16px",
          }}>
            {waitlistState === "done" ? (
              <div style={{ textAlign: "center", padding: "8px 0" }}>
                <p style={{ fontSize: "14px", color: "#22c55e", fontWeight: 700, margin: "0 0 4px" }}>
                  You're subscribed!
                </p>
                <p style={{ fontSize: "14px", color: "hsl(var(--muted-foreground))", margin: 0 }}>
                  We'll send new lesson packs and tips straight to you.
                  {waitlistCount != null && waitlistCount > 1 && ` You're among ${waitlistCount.toLocaleString()} teachers.`}
                </p>
              </div>
            ) : (
              <>
                <p style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 800, color: "hsl(var(--foreground))" }}>
                  Get new lesson packs in your inbox
                </p>
                <p style={{ margin: "0 0 12px", fontSize: "14px", color: "hsl(var(--muted-foreground))" }}>
                  {totalTeachers != null && totalTeachers > 0
                    ? `${totalTeachers.toLocaleString()} teachers are already using PrepMergency free. Stay in the loop.`
                    : "Drop your email and we'll let you know when new lesson packs drop."}
                </p>
                <div style={{ display: "flex", gap: "6px", width: "100%" }}>
                  <input
                    type="email"
                    placeholder="Your email address"
                    value={waitlistEmail}
                    onChange={e => { setWaitlistState("idle"); setWaitlistEmail(e.target.value); }}
                    onKeyDown={e => { if (e.key === "Enter") handleWaitlistSubmit(); }}
                    style={{
                      flex: 1, minHeight: "48px",
                      borderRadius: "10px",
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--background))",
                      color: "hsl(var(--foreground))",
                      padding: "0 12px",
                      fontSize: "15px",
                      outline: "none",
                      WebkitTapHighlightColor: "transparent",
                    }}
                  />
                  <button
                    onClick={handleWaitlistSubmit}
                    disabled={waitlistState === "loading" || !waitlistEmail.trim()}
                    style={{
                      minHeight: "48px", padding: "0 14px",
                      borderRadius: "10px", border: "none",
                      background: waitlistEmail.trim() && waitlistState !== "loading"
                        ? "hsl(var(--primary))" : "hsl(var(--muted))",
                      color: "#fff",
                      fontSize: "14px", fontWeight: 700,
                      cursor: waitlistEmail.trim() ? "pointer" : "default",
                      WebkitTapHighlightColor: "transparent",
                      transition: "background 0.15s",
                      flexShrink: 0,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {waitlistState === "loading" ? "…" : "Keep me posted →"}
                  </button>
                </div>
              </>
            )}
            {waitlistState === "error" && (
              <p style={{ fontSize: "13px", color: "hsl(var(--destructive))", margin: "6px 0 0", textAlign: "center" }}>
                Something went wrong — try again.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ═══ REFERRAL (logged-in) ═══ */}
      {isLoggedIn && (
        <div className="pm-anim" style={{ animationDelay: "560ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "16px", zIndex: 1 }}>
          <ReferralCard />
        </div>
      )}

      {/* ═══ TELL A COLLEAGUE ═══ */}
      <div className="pm-anim" style={{ animationDelay: "580ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "16px", textAlign: "center", zIndex: 1 }}>
        <p style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 700, color: "hsl(var(--foreground))" }}>
          Know a teacher who'd love this?
        </p>
        <p style={{ margin: "0 0 10px", fontSize: "14px", color: "hsl(var(--muted-foreground))" }}>
          Share PrepMergency and help them survive their next crisis.
        </p>
        <ShareRow />
      </div>

      {/* ═══ APP RATING ═══ */}
      <div className="pm-anim" style={{ animationDelay: "600ms", marginBottom: "16px", width: "100%", maxWidth: "var(--pm-container-width)", zIndex: 1 }}>
        <AppRating />
      </div>

      {/* ═══ TESTIMONIAL TICKER ═══ */}
      <div className="pm-anim" style={{ animationDelay: "620ms", marginBottom: "20px", width: "100%", maxWidth: "var(--pm-container-width)", zIndex: 1 }}>
        <TestimonialTicker />
      </div>

      {/* ═══ USER GUIDE LINK ═══ */}
      <div className="pm-anim" style={{ animationDelay: "640ms", marginBottom: "6px", zIndex: 1 }}>
        <button
          onClick={() => { window.location.href = window.location.pathname.replace(/\/$/, "") + "/docs"; }}
          style={{
            background: "none", border: "none", cursor: "pointer",
            fontSize: "13px", color: "hsl(var(--muted-foreground))",
            fontWeight: 500, padding: "4px 8px",
            textDecoration: "underline", textDecorationColor: "hsl(var(--border))",
            opacity: 0.7, transition: "opacity 0.15s",
            WebkitTapHighlightColor: "transparent",
          }}
          onPointerEnter={e => { e.currentTarget.style.opacity = "1"; }}
          onPointerLeave={e => { e.currentTarget.style.opacity = "0.7"; }}
        >
          User Guide
        </button>
      </div>

      {/* ═══ FOOTER LINKS — Legal & About ═══ */}
      <div className="pm-anim" style={{ animationDelay: "660ms", width: "100%", maxWidth: "var(--pm-container-width)", marginBottom: "16px", textAlign: "center", zIndex: 1 }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "4px" }}>
          {[
            { label: "Legal", path: "/legal" },
            { label: "·", path: null },
            { label: "About", path: "/about" },
          ].map((item, i) =>
            item.path ? (
              <button
                key={i}
                onClick={() => { window.location.href = window.location.pathname.replace(/\/$/, "") + item.path; }}
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  fontSize: "13px", color: "hsl(var(--muted-foreground))",
                  fontWeight: 500, padding: "4px 6px",
                  opacity: 0.65, transition: "opacity 0.15s",
                  WebkitTapHighlightColor: "transparent",
                }}
                onPointerEnter={e => { e.currentTarget.style.opacity = "1"; }}
                onPointerLeave={e => { e.currentTarget.style.opacity = "0.65"; }}
              >
                {item.label}
              </button>
            ) : (
              <span key={i} style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", opacity: 0.4 }}>·</span>
            )
          )}
        </div>
        <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "4px 0 0", opacity: 0.4 }}>
          © {new Date().getFullYear()} Lourens Breytenbach
        </p>
      </div>

      {/* ═══ FLOATING BUTTONS — deferred until user scrolls past hero ═══ */}

      {/* "Get Promoted" — bottom-left, hidden for Pro users */}
      {hasScrolled && onUpgrade && !user?.isPro && (
        <button
          onClick={onUpgrade}
          title="PrepMergency Pro — Annual Plan"
          aria-label="Upgrade to PrepMergency Pro"
          style={{
            position: "fixed", bottom: "calc(env(safe-area-inset-bottom, 0px) + 14px)", left: "14px",
            minHeight: "48px", padding: "0 12px",
            borderRadius: "24px",
            border: "1px solid hsl(var(--primary)/0.35)",
            background: "linear-gradient(135deg, hsl(var(--primary)/0.15), hsl(var(--primary)/0.05))",
            color: "hsl(var(--primary))",
            fontSize: "13px", fontWeight: 700,
            cursor: "pointer",
            display: "flex", alignItems: "center", gap: "4px",
            WebkitTapHighlightColor: "transparent",
            letterSpacing: "0.02em", opacity: 0.85,
            transition: "opacity 0.15s",
            zIndex: 10,
          }}
          onPointerEnter={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.borderColor = "hsl(var(--primary)/0.6)"; }}
          onPointerLeave={e => { e.currentTarget.style.opacity = "0.85"; e.currentTarget.style.borderColor = "hsl(var(--primary)/0.35)"; }}
        >
          ⭐ Get Promoted
        </button>
      )}

      {/* Watch video pill — bottom-right-ish */}
      {hasScrolled && onWatchVideo && (
        <button
          onClick={onWatchVideo}
          title="Watch the PrepMergency intro video"
          aria-label="Watch intro video"
          style={{
            position: "fixed", bottom: "calc(env(safe-area-inset-bottom, 0px) + 14px)", right: "58px",
            minHeight: "48px", padding: "0 11px",
            borderRadius: "24px",
            border: "1px solid hsl(var(--border))",
            background: "hsl(var(--card))",
            color: "hsl(var(--muted-foreground))",
            fontSize: "13px", fontWeight: 600,
            cursor: "pointer",
            display: "flex", alignItems: "center", gap: "4px",
            WebkitTapHighlightColor: "transparent",
            opacity: 0.7,
            transition: "opacity 0.15s",
            zIndex: 10,
          }}
          onPointerEnter={e => { e.currentTarget.style.opacity = "1"; }}
          onPointerLeave={e => { e.currentTarget.style.opacity = "0.7"; }}
        >
          ▶ Watch intro
        </button>
      )}

      {/* "?" help button — bottom-right */}
      {hasScrolled && onShowOnboarding && (
        <button
          onClick={onShowOnboarding}
          title="How to use PrepMergency"
          aria-label="Show onboarding guide"
          style={{
            position: "fixed", bottom: "calc(env(safe-area-inset-bottom, 0px) + 14px)", right: "14px",
            width: "48px", height: "48px",
            borderRadius: "50%",
            border: "1px solid hsl(var(--border))",
            background: "hsl(var(--card))",
            color: "hsl(var(--muted-foreground))",
            fontSize: "15px", fontWeight: 700,
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            WebkitTapHighlightColor: "transparent", opacity: 0.7,
            transition: "opacity 0.15s",
            zIndex: 10,
          }}
          onPointerEnter={e => { e.currentTarget.style.opacity = "1"; }}
          onPointerLeave={e => { e.currentTarget.style.opacity = "0.7"; }}
        >
          ?
        </button>
      )}
    </div>
  );
}
