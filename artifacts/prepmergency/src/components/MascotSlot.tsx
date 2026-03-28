import { useState, useEffect } from "react";

const BASE = import.meta.env.BASE_URL;

const IMAGES: Record<string, string> = {
  idle:      `${BASE}caius-happy.png`,
  thinking:  `${BASE}caius-thinking.png`,
  happy:     `${BASE}caius-happy.png`,
  sorry:     `${BASE}caius-thinking.png`,
  thankyou:  `${BASE}caius-pointing.png`,
};

const OBJECT_POSITION: Record<string, string> = {
  idle:     "center 10%",
  thinking: "center 15%",
  happy:    "center 10%",
  sorry:    "center 15%",
  thankyou: "center 12%",
};

const BUBBLES: Record<string, string | null> = {
  idle:     null,
  thinking: "On it…",
  happy:    "Lesson ready!",
  sorry:    "Sorry…",
  thankyou: "There you go!",
};

export type CaiusMood = "idle" | "thinking" | "happy" | "sorry" | "thankyou";

interface MascotSlotProps {
  mood?: CaiusMood;
  size?: number;
  className?: string;
  /** Pass false to suppress the speech bubble even when the mood has one */
  bubble?: boolean;
}

export default function MascotSlot({ mood = "idle", size = 120, className, bubble = true }: MascotSlotProps) {
  const [open, setOpen] = useState(false);

  const src      = IMAGES[mood] ?? IMAGES.idle;
  const objPos   = OBJECT_POSITION[mood] ?? "center 10%";
  const rawBubble = BUBBLES[mood];
  const showBubble = bubble && rawBubble !== null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div
        className={className}
        role="button"
        tabIndex={0}
        aria-label="Meet Caius Dent"
        onClick={() => setOpen(true)}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(true); } }}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          width: size,
          height: size,
          flexShrink: 0,
          cursor: "pointer",
          animation: mood === "happy"
            ? "mascot-bounce 0.6s ease 1"
            : mood === "thankyou"
            ? "mascot-bounce 0.5s ease 1"
            : mood === "thinking" || mood === "sorry"
            ? "mascot-tilt 2.2s ease-in-out infinite"
            : "mascot-float 3.2s ease-in-out infinite",
        }}
        data-mascot-mood={mood}
      >
        <img
          src={src}
          alt="Caius Dent"
          style={{
            width: size,
            height: size,
            borderRadius: "50%",
            objectFit: "cover",
            objectPosition: objPos,
            boxShadow: `0 0 0 3px hsl(var(--primary) / 0.25), 0 6px 24px hsl(24 30% 50% / 0.18)`,
            display: "block",
            userSelect: "none",
          }}
          draggable={false}
        />

        {showBubble && (
          <div
            className="cauis-bubble"
            style={{
              position: "absolute",
              top: "-6px",
              right: "-10px",
              background: "hsl(var(--card))",
              border: "1.5px solid hsl(var(--primary) / 0.28)",
              borderRadius: "10px 10px 10px 2px",
              padding: "5px 9px",
              fontSize: "11px",
              fontWeight: 700,
              color: "hsl(var(--foreground))",
              whiteSpace: "nowrap",
              boxShadow: "0 2px 12px hsl(0 0% 0% / 0.12)",
              animation: "bubble-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both",
              lineHeight: 1.3,
              zIndex: 2,
            }}
          >
            {rawBubble}
          </div>
        )}

        <style>{`
          @keyframes mascot-float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-5px); }
          }
          @keyframes mascot-tilt {
            0%, 100% { transform: rotate(0deg); }
            30% { transform: rotate(-3deg); }
            70% { transform: rotate(3deg); }
          }
          @keyframes mascot-bounce {
            0% { transform: scale(1) translateY(0); }
            30% { transform: scale(1.1) translateY(-5px); }
            60% { transform: scale(0.97) translateY(2px); }
            100% { transform: scale(1) translateY(0); }
          }
          @keyframes bubble-pop {
            from { opacity: 0; transform: scale(0.5) translateY(4px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          .cauis-bubble::after {
            content: '';
            position: absolute;
            bottom: -6px;
            left: 8px;
            width: 0;
            height: 0;
            border-left: 5px solid transparent;
            border-right: 5px solid transparent;
            border-top: 6px solid hsl(var(--card));
            filter: drop-shadow(0 1px 0 hsl(var(--primary) / 0.28));
          }
          @keyframes caius-lightbox-in {
            from { opacity: 0; transform: scale(0.88); }
            to   { opacity: 1; transform: scale(1); }
          }
        `}</style>
      </div>

      {/* ── Lightbox overlay ── */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Caius Dent"
          onClick={() => setOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(0,0,0,0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backdropFilter: "blur(4px)",
            WebkitBackdropFilter: "blur(4px)",
          }}
        >
          {/* Card — stop propagation so clicking the image itself doesn't close */}
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position: "relative",
              animation: "caius-lightbox-in 0.22s cubic-bezier(0.34,1.56,0.64,1) both",
            }}
          >
            <img
              src={`${BASE}caius-happy.png`}
              alt="Caius Dent"
              style={{
                width: "min(340px, 82vw)",
                height: "min(340px, 82vw)",
                borderRadius: "16px",
                objectFit: "cover",
                objectPosition: "center 10%",
                boxShadow: "0 8px 48px rgba(0,0,0,0.45)",
                display: "block",
                userSelect: "none",
              }}
              draggable={false}
            />

            {/* × close button */}
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              style={{
                position: "absolute",
                top: "-14px",
                right: "-14px",
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                border: "none",
                background: "hsl(var(--card))",
                color: "hsl(var(--foreground))",
                fontSize: "18px",
                lineHeight: 1,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 12px rgba(0,0,0,0.25)",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}
