import { useEffect, useRef, useState } from "react";

interface RescueOverlayProps {
  visible: boolean;
  onDone: () => void;
}

const PHRASES = [
  "Hang in there, Sir / Ma'am.",
  "Relief is on the way.",
];

const DURATION_MS = 2500;

export default function RescueOverlay({ visible, onDone }: RescueOverlayProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [phraseVisible, setPhraseVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const doneRef = useRef(false);
  const startRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const phraseCycleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const doneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!visible) {
      setOverlayVisible(false);
      setProgress(0);
      setPhraseIndex(0);
      setPhraseVisible(true);
      doneRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (phraseCycleRef.current) clearInterval(phraseCycleRef.current);
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
      return;
    }

    doneRef.current = false;
    setProgress(0);
    setPhraseIndex(0);
    setPhraseVisible(true);

    const showTimer = setTimeout(() => {
      setOverlayVisible(true);
    }, 50);

    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const p = Math.min(1, elapsed / DURATION_MS);
      setProgress(p);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);

    const PHRASE_HOLD_MS = 1100;
    let idx = 0;
    phraseCycleRef.current = setInterval(() => {
      setPhraseVisible(false);
      setTimeout(() => {
        idx = (idx + 1) % PHRASES.length;
        setPhraseIndex(idx);
        setPhraseVisible(true);
      }, 250);
    }, PHRASE_HOLD_MS + 250);

    doneTimerRef.current = setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        setOverlayVisible(false);
        setTimeout(onDone, 300);
      }
    }, DURATION_MS);

    return () => {
      clearTimeout(showTimer);
      cancelAnimationFrame(rafRef.current);
      if (phraseCycleRef.current) clearInterval(phraseCycleRef.current);
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
    };
  }, [visible]);

  if (!visible && !overlayVisible) return null;

  return (
    <>
      <style>{`
        @keyframes rescuePulse {
          0%, 100% { transform: scale(1); opacity: 0.9; }
          50% { transform: scale(1.13); opacity: 1; }
        }
        @keyframes rescueIconPulse {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 0px #22c55e); }
          50% { transform: scale(1.1); filter: drop-shadow(0 0 18px #22c55e); }
        }
        @keyframes rescueFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes rescueFadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        .rescue-overlay {
          animation: rescueFadeIn 0.3s ease forwards;
        }
        .rescue-overlay.hiding {
          animation: rescueFadeOut 0.3s ease forwards;
        }
      `}</style>

      <div
        className={`rescue-overlay${!overlayVisible ? " hiding" : ""}`}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 100,
          background: "rgba(0, 14, 8, 0.97)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px 24px",
        }}
      >
        {/* Ambient green radial glow */}
        <div style={{
          position: "absolute",
          top: "30%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(34,197,94,0.18) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "rescuePulse 2s ease-in-out infinite",
        }} />

        {/* Icon */}
        <div style={{
          fontSize: "72px",
          lineHeight: 1,
          marginBottom: "28px",
          animation: "rescueIconPulse 1.4s ease-in-out infinite",
          position: "relative",
          zIndex: 1,
        }}>
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
            <rect x="4" y="4" width="36" height="36" rx="8" fill="white" opacity="0.15"/>
            <rect x="19" y="10" width="6" height="24" rx="3" fill="white"/>
            <rect x="10" y="19" width="24" height="6" rx="3" fill="white"/>
          </svg>
        </div>

        {/* Headline */}
        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(22px, 6vw, 30px)",
          fontWeight: 900,
          color: "#ffffff",
          textAlign: "center",
          letterSpacing: "-0.02em",
          lineHeight: 1.2,
          margin: "0 0 16px",
          position: "relative",
          zIndex: 1,
        }}>
          PrepMergency<br />
          <span style={{ color: "#22c55e" }}>to the rescue!</span>
        </h1>

        {/* Cycling phrase */}
        <p style={{
          fontSize: "clamp(15px, 4vw, 18px)",
          color: "rgba(255,255,255,0.75)",
          textAlign: "center",
          fontWeight: 500,
          lineHeight: 1.5,
          margin: "0 0 48px",
          opacity: phraseVisible ? 1 : 0,
          transform: phraseVisible ? "translateY(0)" : "translateY(6px)",
          transition: "opacity 0.25s ease, transform 0.25s ease",
          position: "relative",
          zIndex: 1,
          minHeight: "2em",
        }}>
          {PHRASES[phraseIndex]}
        </p>

        {/* Progress bar */}
        <div style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "3px",
          background: "rgba(34,197,94,0.15)",
        }}>
          <div style={{
            height: "100%",
            width: `${progress * 100}%`,
            background: "linear-gradient(90deg, #22c55e, #4ade80)",
            transition: "none",
            boxShadow: "0 0 8px rgba(34,197,94,0.6)",
          }} />
        </div>

        {/* Green dots decorative */}
        <div style={{ display: "flex", gap: "6px", position: "absolute", bottom: "20px", left: "50%", transform: "translateX(-50%)" }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: "6px", height: "6px",
              borderRadius: "50%",
              background: progress > (i + 1) / 4 ? "#22c55e" : "rgba(34,197,94,0.25)",
              transition: "background 0.3s ease",
            }} />
          ))}
        </div>
      </div>
    </>
  );
}
