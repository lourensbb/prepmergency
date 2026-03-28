import { useState, useEffect, useRef, useCallback } from "react";
import type { StandardMission } from "@/lib/missions-library";

interface SpeechRecognitionResultItem {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResult {
  readonly length: number;
  isFinal: boolean;
  [index: number]: SpeechRecognitionResultItem;
}
interface SpeechRecognitionResultList {
  readonly length: number;
  [index: number]: SpeechRecognitionResult;
}
interface ISpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}
interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: ISpeechRecognitionEvent) => void) | null;
  onerror: ((e: Event) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
declare global {
  interface Window {
    SpeechRecognition: { new(): ISpeechRecognition } | undefined;
    webkitSpeechRecognition: { new(): ISpeechRecognition } | undefined;
  }
}

type VoiceScreen =
  | "idle"
  | "listening"
  | "heard"
  | "matching"
  | "results"
  | "fallback"
  | "fallback-matching";

const SESSION_KEY = "prepmergency_voice_sessions";
const MAX_SESSIONS = 3;
const LISTEN_TIMEOUT_MS = 18000;

interface VoiceSession {
  transcript: string;
  timestamp: number;
  missions: StandardMission[];
}

function getApiBase() {
  return import.meta.env.BASE_URL.replace(/\/$/, "");
}

function hasSpeechSupport() {
  return typeof window !== "undefined" &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function loadSessions(): VoiceSession[] {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveSession(session: VoiceSession) {
  const sessions = loadSessions();
  const updated = [session, ...sessions].slice(0, MAX_SESSIONS);
  localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
}

function WaveBar({ delay }: { delay: number }) {
  return (
    <div style={{
      width: "4px",
      height: "32px",
      borderRadius: "2px",
      background: "linear-gradient(to top, #22c55e, #4ade80)",
      animation: "voiceWave 0.7s ease-in-out infinite",
      animationDelay: `${delay}ms`,
      transformOrigin: "center",
    }} />
  );
}

function WaveAnimation() {
  return (
    <>
      <style>{`
        @keyframes voiceWave {
          0%, 100% { transform: scaleY(0.3); opacity: 0.6; }
          50% { transform: scaleY(1); opacity: 1; }
        }
        @keyframes micPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.5); }
          50% { box-shadow: 0 0 0 14px rgba(34, 197, 94, 0); }
        }
      `}</style>
      <div style={{ display: "flex", alignItems: "center", gap: "5px", height: "40px" }}>
        {[0, 120, 60, 180, 30].map((delay, i) => (
          <WaveBar key={i} delay={delay} />
        ))}
      </div>
    </>
  );
}

function MissionResultCard({ mission, onSelect }: { mission: StandardMission; onSelect?: (m: StandardMission) => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={() => { setExpanded((v) => !v); onSelect?.(mission); }}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setExpanded((v) => !v); } }}
      style={{
        background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(var(--card-gradient-to)) 100%)",
        border: `1.5px solid ${expanded ? "rgba(34,197,94,0.5)" : "hsl(var(--border))"}`,
        borderRadius: "16px",
        padding: "16px",
        position: "relative",
        overflow: "hidden",
        cursor: "pointer",
        WebkitTapHighlightColor: "transparent",
        transition: "border-color 0.15s",
      }}
    >
      <div style={{
        position: "absolute",
        top: 0, left: 0, right: 0,
        height: "2px",
        background: "linear-gradient(90deg, #22c55e, #4ade80)",
      }} />
      <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
        <div style={{
          flexShrink: 0,
          width: "32px",
          height: "32px",
          borderRadius: "10px",
          background: "linear-gradient(160deg, #22c55e, #16a34a)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "13px",
          fontWeight: 800,
          color: "#fff",
          fontFamily: "var(--font-display)",
        }}>
          {mission.number}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px", marginBottom: "4px" }}>
            <h4 style={{
              fontFamily: "var(--font-display)",
              fontSize: "15px",
              fontWeight: 800,
              margin: 0,
              color: "hsl(var(--foreground))",
              letterSpacing: "-0.01em",
              flex: 1,
            }}>
              {mission.title}
            </h4>
            <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", flexShrink: 0, transition: "transform 0.15s", transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}>
              ▼
            </span>
          </div>
          <p style={{
            fontSize: "13px",
            color: "hsl(var(--muted-foreground))",
            margin: "0 0 8px",
            lineHeight: 1.5,
          }}>
            {mission.mission}
          </p>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            background: "rgba(34, 197, 94, 0.08)",
            border: "1px solid rgba(34, 197, 94, 0.2)",
            borderRadius: "8px",
            padding: "3px 10px",
          }}>
            <span style={{ fontSize: "13px", fontWeight: 800, color: "#22c55e", letterSpacing: "0.04em", textTransform: "uppercase" }}>
              {mission.newWord.word}
            </span>
            <span style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
              — {mission.newWord.definition}
            </span>
          </div>
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid hsl(var(--border))" }}>
          <p style={{ fontSize: "13px", fontWeight: 700, color: "#22c55e", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "0.07em" }}>
            Checklist
          </p>
          <ul style={{ listStyle: "none", margin: "0 0 10px", padding: 0, display: "flex", flexDirection: "column", gap: "4px" }}>
            {mission.checklist.map((item, i) => (
              <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "6px", fontSize: "13px", color: "hsl(var(--foreground))" }}>
                <span style={{ color: "#22c55e", fontWeight: 700, flexShrink: 0 }}>✓</span>
                {item}
              </li>
            ))}
          </ul>
          <p style={{ fontSize: "13px", color: "hsl(var(--primary))", fontWeight: 600, margin: 0, fontStyle: "italic" }}>
            "{mission.praise}"
          </p>
        </div>
      )}
    </div>
  );
}

function SessionHistory() {
  const [open, setOpen] = useState(false);
  const [sessions, setSessions] = useState<VoiceSession[]>([]);

  useEffect(() => {
    setSessions(loadSessions());
  }, [open]);

  if (sessions.length === 0) return null;

  return (
    <div style={{ marginTop: "10px" }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          background: "none",
          border: "none",
          color: "hsl(var(--muted-foreground))",
          fontSize: "13px",
          fontWeight: 600,
          cursor: "pointer",
          padding: "4px 0",
          WebkitTapHighlightColor: "transparent",
          display: "flex",
          alignItems: "center",
          gap: "4px",
        }}
      >
        <span>{open ? "▼" : "▶"}</span>
        Recent sessions ({sessions.length})
      </button>
      {open && (
        <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "8px" }}>
          {sessions.map((s, i) => (
            <div
              key={i}
              style={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "10px",
                padding: "10px 12px",
              }}
            >
              <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 4px" }}>
                {new Date(s.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
              <p style={{ fontSize: "13px", fontWeight: 600, color: "hsl(var(--foreground))", margin: "0 0 4px", fontStyle: "italic" }}>
                "{s.transcript}"
              </p>
              <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: 0 }}>
                → {s.missions.map((m) => m.title).join(", ")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface VoiceEmergencyProps {
  onVoiceMission?: (mission: StandardMission) => void;
  compact?: boolean;
  onMoodChange?: (mood: "idle" | "thinking" | "happy" | "sorry" | "thankyou") => void;
}

export default function VoiceEmergency({ onVoiceMission, compact = false, onMoodChange }: VoiceEmergencyProps) {
  const [screen, setScreen] = useState<VoiceScreen>(
    hasSpeechSupport() ? "idle" : "fallback"
  );
  const [transcript, setTranscript] = useState("");
  const [textInput, setTextInput] = useState("");
  const [missions, setMissions] = useState<StandardMission[]>([]);
  const [showTip, setShowTip] = useState(false);
  const [timeLeft, setTimeLeft] = useState(LISTEN_TIMEOUT_MS / 1000);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transcriptRef = useRef("");

  const stopRecognition = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
  }, []);

  const matchMissions = useCallback(async (text: string) => {
    setScreen("matching");
    onMoodChange?.("thinking");
    try {
      const res = await fetch(`${getApiBase()}/api/voice-missions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: text }),
      });
      const data = await res.json();
      const matched: StandardMission[] = data.missions ?? [];
      setMissions(matched);
      saveSession({ transcript: text, timestamp: Date.now(), missions: matched });
      setScreen("results");
      onMoodChange?.("happy");
    } catch {
      setMissions([]);
      setScreen("results");
      onMoodChange?.("happy");
    }
  }, [onMoodChange]);

  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SR) { setScreen("fallback"); return; }

    setTranscript("");
    setTimeLeft(LISTEN_TIMEOUT_MS / 1000);
    setScreen("listening");

    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognitionRef.current = recognition;

    recognition.onresult = (event: ISpeechRecognitionEvent) => {
      const result = event.results[event.results.length - 1];
      const text = result[0].transcript;
      transcriptRef.current = text;
      setTranscript(text);
      if (result.isFinal) {
        stopRecognition();
        setScreen("heard");
      }
    };

    recognition.onerror = () => {
      stopRecognition();
      if (transcriptRef.current.trim()) {
        setScreen("heard");
      } else {
        setScreen("idle");
      }
    };

    recognition.onend = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    recognition.start();

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);

    timeoutRef.current = setTimeout(() => {
      stopRecognition();
      setScreen((s) => {
        if (s === "listening") {
          return transcriptRef.current.trim() ? "heard" : "idle";
        }
        return s;
      });
    }, LISTEN_TIMEOUT_MS);
  }, [stopRecognition]);

  useEffect(() => () => stopRecognition(), [stopRecognition]);

  const handleConfirm = () => matchMissions(transcript);
  const handleRetry = () => startListening();
  const handleTextSubmit = () => {
    const t = textInput.trim();
    if (!t) return;
    setTranscript(t);
    matchMissions(t);
  };
  const handleReset = () => {
    setMissions([]);
    setTranscript("");
    setTextInput("");
    setScreen(hasSpeechSupport() ? "idle" : "fallback");
  };

  return (
    <div style={{ width: "100%", maxWidth: "360px" }}>
      <style>{`
        @keyframes voiceWave {
          0%, 100% { transform: scaleY(0.3); opacity: 0.6; }
          50% { transform: scaleY(1); opacity: 1; }
        }
        @keyframes micPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.45), 0 2px 16px rgba(34, 197, 94, 0.35); }
          50% { box-shadow: 0 0 0 12px rgba(34, 197, 94, 0), 0 2px 16px rgba(34, 197, 94, 0.35); }
        }
      `}</style>

      {screen === "idle" && compact && (
        <button
          onClick={startListening}
          style={{
            width: "100%",
            height: "50px",
            borderRadius: "14px",
            border: "1.5px solid rgba(34,197,94,0.35)",
            background: "linear-gradient(160deg, hsl(var(--card-gradient-to)) 0%, hsl(var(--card-gradient-deep)) 100%)",
            color: "hsl(var(--foreground))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            padding: "0 16px",
            cursor: "pointer",
            WebkitTapHighlightColor: "transparent",
            transition: "border-color 0.15s, transform 0.1s",
          }}
          onPointerDown={e => { e.currentTarget.style.transform = "scale(0.98)"; e.currentTarget.style.borderColor = "rgba(34,197,94,0.7)"; }}
          onPointerUp={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "rgba(34,197,94,0.35)"; }}
          onPointerLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "rgba(34,197,94,0.35)"; }}
          aria-label="Speak to get a lesson"
        >
          <span style={{ fontSize: "18px", flexShrink: 0 }}>🎤</span>
          <span style={{ fontSize: "14px", color: "#22c55e", fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase" }}>Speak Now →</span>
        </button>
      )}

      {screen === "fallback" && compact && (
        <div style={{
          width: "100%",
          display: "flex",
          gap: "8px",
          alignItems: "center",
        }}>
          <input
            value={textInput}
            onChange={e => setTextInput(e.target.value)}
            placeholder="Describe your situation…"
            onKeyDown={e => { if (e.key === "Enter") handleTextSubmit(); }}
            style={{
              flex: 1,
              height: "50px",
              borderRadius: "14px",
              border: "1.5px solid hsl(var(--border))",
              background: "hsl(var(--card))",
              color: "hsl(var(--foreground))",
              fontSize: "13px",
              padding: "0 14px",
              outline: "none",
              caretColor: "#22c55e",
              fontFamily: "var(--font-sans)",
            }}
            aria-label="Type your class emergency"
          />
          <button
            onClick={handleTextSubmit}
            disabled={!textInput.trim()}
            style={{
              height: "50px",
              width: "50px",
              borderRadius: "14px",
              border: "none",
              background: textInput.trim() ? "linear-gradient(160deg,#22c55e,#16a34a)" : "hsl(var(--muted))",
              color: "#fff",
              fontSize: "18px",
              cursor: textInput.trim() ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              WebkitTapHighlightColor: "transparent",
            }}
            aria-label="Find missions"
          >
            →
          </button>
        </div>
      )}

      {screen === "idle" && !compact && (
        <div style={{
          background: "linear-gradient(145deg, hsl(var(--card-gradient-to)) 0%, hsl(var(--card-gradient-deep)) 100%)",
          border: "1.5px solid rgba(34, 197, 94, 0.3)",
          borderRadius: "20px",
          padding: "20px",
          textAlign: "center",
          position: "relative",
        }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: "linear-gradient(90deg, #22c55e, #4ade80)", borderRadius: "20px 20px 0 0" }} />

          {/* Caius greeting video */}
          <div style={{
            width: "170px",
            margin: "0 auto 14px",
            borderRadius: "12px",
            overflow: "hidden",
            position: "relative",
            boxShadow: "0 0 0 2px rgba(34,197,94,0.25), 0 4px 16px rgba(0,0,0,0.25)",
          }}>
            <video
              src={`${import.meta.env.BASE_URL}caius-greet.mp4`}
              autoPlay
              muted
              playsInline
              style={{ width: "100%", display: "block", maxHeight: "150px", objectFit: "cover" }}
            />
            <div style={{
              position: "absolute",
              bottom: "6px",
              left: "8px",
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}>
              <img
                src={`${import.meta.env.BASE_URL}caius-happy.png`}
                alt="Caius"
                style={{ width: "18px", height: "18px", borderRadius: "50%", objectFit: "cover", objectPosition: "center 10%", border: "1.5px solid rgba(34,197,94,0.7)" }}
              />
              <span style={{ fontSize: "10px", fontWeight: 700, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}>Caius Dent</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginBottom: "6px" }}>
            <p style={{
              fontSize: "13px",
              fontWeight: 800,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#22c55e",
              margin: 0,
            }}>
              Tell me what you need
            </p>
            <button
              onClick={() => setShowTip((v) => !v)}
              style={{
                width: "18px",
                height: "18px",
                borderRadius: "50%",
                background: "#ef4444",
                border: "none",
                color: "#fff",
                fontSize: "13px",
                fontWeight: 800,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                WebkitTapHighlightColor: "transparent",
                flexShrink: 0,
              }}
              aria-label="How to use voice emergency"
            >
              ?
            </button>
          </div>

          {showTip && (
            <div style={{
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: "10px",
              padding: "8px 12px",
              marginBottom: "12px",
              fontSize: "13px",
              color: "hsl(var(--muted-foreground))",
              lineHeight: 1.5,
              textAlign: "left",
            }}>
              Tap the mic, then speak: <em>"Grade 9, 32 learners, they're tired, 30 minutes left."</em> The app picks your 3 best missions instantly.
            </div>
          )}

          <p style={{
            fontSize: "13px",
            color: "hsl(var(--muted-foreground))",
            margin: "0 0 14px",
            lineHeight: 1.4,
            fontStyle: "italic",
          }}>
            Watch this live: speak your problem once, get missions in seconds.
          </p>

          <button
            onClick={startListening}
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "50%",
              border: "2px solid rgba(34, 197, 94, 0.6)",
              background: "linear-gradient(160deg, #22c55e 0%, #16a34a 100%)",
              color: "#fff",
              fontSize: "28px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 12px",
              animation: "micPulse 2.5s ease-in-out infinite",
              WebkitTapHighlightColor: "transparent",
              transition: "transform 0.12s",
            }}
            aria-label="Start voice input"
          >
            🎤
          </button>

          <p style={{
            fontSize: "13px",
            fontWeight: 800,
            color: "#22c55e",
            margin: 0,
            letterSpacing: "-0.01em",
          }}>
            911 — What's your emergency?
          </p>

          <SessionHistory />
        </div>
      )}

      {screen === "listening" && (
        <div style={{
          background: "linear-gradient(145deg, hsl(var(--card-gradient-to)) 0%, hsl(var(--card-gradient-deep)) 100%)",
          border: "1.5px solid rgba(34, 197, 94, 0.5)",
          borderRadius: "20px",
          padding: "20px",
          textAlign: "center",
        }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: "linear-gradient(90deg, #22c55e, #4ade80)", borderRadius: "20px 20px 0 0" }} />
          <p style={{ fontSize: "13px", fontWeight: 700, color: "#22c55e", margin: "0 0 12px", letterSpacing: "0.05em", textTransform: "uppercase" }}>
            Listening… ({timeLeft}s)
          </p>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "14px" }}>
            <WaveAnimation />
          </div>
          {transcript && (
            <p style={{
              fontSize: "14px",
              color: "hsl(var(--foreground))",
              margin: "0 0 12px",
              lineHeight: 1.5,
              fontStyle: "italic",
              background: "hsl(var(--card))",
              borderRadius: "10px",
              padding: "8px 12px",
            }}>
              "{transcript}"
            </p>
          )}
          <button
            onClick={() => { stopRecognition(); setScreen(transcript.trim() ? "heard" : "idle"); }}
            style={{
              background: "none",
              border: "1px solid hsl(var(--border))",
              borderRadius: "10px",
              padding: "7px 16px",
              fontSize: "13px",
              color: "hsl(var(--muted-foreground))",
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            Stop early
          </button>
        </div>
      )}

      {screen === "heard" && (
        <div style={{
          background: "linear-gradient(145deg, hsl(var(--card-gradient-to)) 0%, hsl(var(--card-gradient-deep)) 100%)",
          border: "1.5px solid rgba(34, 197, 94, 0.4)",
          borderRadius: "20px",
          padding: "20px",
        }}>
          <p style={{ fontSize: "13px", fontWeight: 700, color: "#22c55e", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            I heard:
          </p>
          <div style={{
            background: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "12px",
            padding: "12px 14px",
            marginBottom: "16px",
          }}>
            <p style={{
              fontSize: "15px",
              color: "hsl(var(--foreground))",
              margin: 0,
              lineHeight: 1.55,
              fontStyle: "italic",
            }}>
              "{transcript}"
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={handleConfirm}
              style={{
                flex: 2,
                padding: "13px",
                borderRadius: "12px",
                border: "none",
                background: "linear-gradient(160deg, #22c55e 0%, #16a34a 100%)",
                color: "#fff",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              That's correct ✓
            </button>
            <button
              onClick={handleRetry}
              style={{
                flex: 1,
                padding: "13px",
                borderRadius: "12px",
                border: "1.5px solid hsl(var(--border))",
                background: "hsl(var(--card))",
                color: "hsl(var(--foreground))",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {screen === "matching" && (
        <div style={{
          background: "linear-gradient(145deg, hsl(var(--card-gradient-to)) 0%, hsl(var(--card-gradient-deep)) 100%)",
          border: "1.5px solid rgba(34, 197, 94, 0.4)",
          borderRadius: "20px",
          padding: "20px",
          textAlign: "center",
          overflow: "hidden",
        }}>
          {/* Caius thinking video */}
          <div style={{
            width: "170px",
            margin: "0 auto 14px",
            borderRadius: "12px",
            overflow: "hidden",
            position: "relative",
            boxShadow: "0 0 0 2px rgba(34,197,94,0.3), 0 4px 16px rgba(0,0,0,0.3)",
          }}>
            <video
              src={`${import.meta.env.BASE_URL}caius-hmm.mp4`}
              autoPlay
              muted
              loop
              playsInline
              style={{ width: "100%", display: "block", maxHeight: "150px", objectFit: "cover" }}
            />
            <div style={{
              position: "absolute",
              bottom: "6px",
              left: "8px",
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}>
              <img
                src={`${import.meta.env.BASE_URL}caius-happy.png`}
                alt="Caius"
                style={{ width: "18px", height: "18px", borderRadius: "50%", objectFit: "cover", objectPosition: "center 10%", border: "1.5px solid rgba(34,197,94,0.7)" }}
              />
              <span style={{ fontSize: "10px", fontWeight: 700, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}>Caius Dent</span>
            </div>
          </div>
          <p style={{ fontSize: "14px", fontWeight: 700, color: "#22c55e", margin: "0 0 4px" }}>Finding your missions…</p>
          <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: 0 }}>Matching to your class right now</p>
        </div>
      )}

      {screen === "results" && (
        <div style={{
          background: "linear-gradient(145deg, hsl(var(--card-gradient-to)) 0%, hsl(var(--card-gradient-deep)) 100%)",
          border: "1.5px solid rgba(34, 197, 94, 0.35)",
          borderRadius: "20px",
          overflow: "hidden",
        }}>
          <div style={{ height: "2px", background: "linear-gradient(90deg, #22c55e, #4ade80)" }} />
          <div style={{ padding: "16px 16px 4px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
              <p style={{ fontSize: "13px", fontWeight: 800, color: "#22c55e", margin: 0, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                3 Missions matched
              </p>
              <button
                onClick={handleReset}
                style={{
                  background: "none",
                  border: "none",
                  color: "hsl(var(--muted-foreground))",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  padding: "2px 6px",
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                ↩ New emergency
              </button>
            </div>
            <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 12px", fontStyle: "italic" }}>
              Based on: "{transcript}"
            </p>
          </div>
          <div style={{ padding: "0 12px 16px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {missions.length > 0 ? (
              missions.map((m) => <MissionResultCard key={m.number} mission={m} onSelect={onVoiceMission} />)
            ) : (
              <div style={{ textAlign: "center", padding: "12px 0 4px" }}>
                <p style={{ fontSize: "14px", color: "hsl(var(--muted-foreground))", margin: "0 0 6px" }}>
                  No exact match found for what you described.
                </p>
                <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 14px", lineHeight: 1.4 }}>
                  Try being more specific — e.g. <em>"Grade 8, 30 learners, they're restless, 20 minutes"</em>
                </p>
                <button
                  onClick={() => onVoiceMission({ number: 1, title: "Quick Creative Writing Sprint", subject: "English", grade: "Any", duration: 20, energyLevel: "calm", description: "Learners write a short story opening from a random prompt.", tags: [] })}
                  style={{
                    background: "hsl(var(--primary)/0.12)",
                    border: "1px solid hsl(var(--primary)/0.3)",
                    borderRadius: "12px",
                    padding: "10px 18px",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "hsl(var(--primary))",
                    cursor: "pointer",
                    WebkitTapHighlightColor: "transparent",
                  }}
                >
                  Try a ready-made lesson instead
                </button>
              </div>
            )}
          </div>
          <SessionHistory />
        </div>
      )}

      {screen === "fallback" && !compact && (
        <div style={{
          background: "linear-gradient(145deg, hsl(var(--card-gradient-to)) 0%, hsl(var(--card-gradient-deep)) 100%)",
          border: "1.5px solid hsl(var(--border))",
          borderRadius: "20px",
          padding: "20px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "10px" }}>
            <span style={{ fontSize: "16px" }}>⌨️</span>
            <p style={{ fontSize: "13px", fontWeight: 800, color: "hsl(var(--primary))", margin: 0, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Describe your emergency
            </p>
          </div>
          <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 12px", lineHeight: 1.4 }}>
            Type your class situation and get 3 matched missions instantly.
          </p>
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="e.g. Grade 9, 32 learners, end of day, tired and restless, 30 minutes left"
            rows={3}
            style={{
              width: "100%",
              background: "hsl(var(--card))",
              border: "1.5px solid hsl(var(--border))",
              borderRadius: "12px",
              padding: "10px 12px",
              color: "hsl(var(--foreground))",
              fontSize: "14px",
              fontFamily: "var(--font-sans)",
              resize: "none",
              outline: "none",
              caretColor: "hsl(var(--primary))",
              boxSizing: "border-box",
              marginBottom: "10px",
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleTextSubmit(); }
            }}
          />
          <button
            onClick={handleTextSubmit}
            disabled={!textInput.trim()}
            style={{
              width: "100%",
              padding: "13px",
              borderRadius: "12px",
              border: "none",
              background: textInput.trim()
                ? "linear-gradient(160deg, hsl(22 100% 62%), hsl(14 100% 54%))"
                : "hsl(var(--muted))",
              color: textInput.trim() ? "#fff" : "hsl(var(--muted-foreground))",
              fontSize: "14px",
              fontWeight: 700,
              cursor: textInput.trim() ? "pointer" : "default",
              WebkitTapHighlightColor: "transparent",
              transition: "all 0.15s",
            }}
          >
            Find my missions →
          </button>
          <SessionHistory />
        </div>
      )}

      {screen === "fallback-matching" && (
        <div style={{
          background: "hsl(var(--card))",
          border: "1.5px solid hsl(var(--border))",
          borderRadius: "20px",
          padding: "24px 20px",
          textAlign: "center",
        }}>
          <div style={{ marginBottom: "12px", display: "flex", justifyContent: "center" }}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="14" stroke="hsl(var(--primary))" strokeWidth="2"/><circle cx="16" cy="16" r="8" stroke="hsl(var(--primary))" strokeWidth="2"/><circle cx="16" cy="16" r="3" fill="hsl(var(--primary))"/></svg>
          </div>
          <p style={{ fontSize: "14px", fontWeight: 700, color: "hsl(var(--primary))", margin: 0 }}>Finding your missions…</p>
        </div>
      )}
    </div>
  );
}
