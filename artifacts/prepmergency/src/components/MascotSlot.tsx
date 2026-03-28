const BASE = import.meta.env.BASE_URL;

const IMAGES: Record<string, string> = {
  idle:      `${BASE}caius-happy.png`,
  thinking:  `${BASE}caius-thinking.png`,
  happy:     `${BASE}caius-happy.png`,
  sorry:     `${BASE}caius-thinking.png`,
};

const OBJECT_POSITION: Record<string, string> = {
  idle:     "center 10%",
  thinking: "center 15%",
  happy:    "center 10%",
  sorry:    "center 15%",
};

const BUBBLES: Record<string, string | null> = {
  idle:     null,
  thinking: "On it…",
  happy:    "Lesson ready!",
  sorry:    "Sorry…",
};

export type CaiusMood = "idle" | "thinking" | "happy" | "sorry";

interface MascotSlotProps {
  mood?: CaiusMood;
  size?: number;
  className?: string;
  /** Pass false to suppress the speech bubble even when the mood has one */
  bubble?: boolean;
}

export default function MascotSlot({ mood = "idle", size = 120, className, bubble = true }: MascotSlotProps) {
  const src      = IMAGES[mood] ?? IMAGES.idle;
  const objPos   = OBJECT_POSITION[mood] ?? "center 10%";
  const rawBubble = BUBBLES[mood];
  const showBubble = bubble && rawBubble !== null;

  return (
    <div
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        width: size,
        height: size,
        flexShrink: 0,
        animation: mood === "happy"
          ? "mascot-bounce 0.6s ease 1"
          : mood === "thinking" || mood === "sorry"
          ? "mascot-tilt 2.2s ease-in-out infinite"
          : "mascot-float 3.2s ease-in-out infinite",
      }}
      aria-hidden="true"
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
      `}</style>
    </div>
  );
}
