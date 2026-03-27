interface MascotSlotProps {
  mood?: "idle" | "thinking" | "happy";
  size?: number;
  className?: string;
}

export default function MascotSlot({ mood = "idle", size = 120, className }: MascotSlotProps) {
  const colors = {
    idle: { body: "hsl(var(--primary) / 0.15)", outline: "hsl(var(--primary) / 0.4)", accent: "hsl(var(--primary) / 0.6)" },
    thinking: { body: "hsl(38 95% 55% / 0.15)", outline: "hsl(38 95% 55% / 0.4)", accent: "hsl(38 95% 55% / 0.6)" },
    happy: { body: "hsl(142 70% 45% / 0.15)", outline: "hsl(142 70% 45% / 0.4)", accent: "hsl(142 70% 45% / 0.6)" },
  };

  const c = colors[mood];

  const eyeY = mood === "happy" ? 42 : 44;
  const mouthPath = mood === "happy"
    ? "M 44 62 Q 60 72 76 62"
    : mood === "thinking"
    ? "M 46 64 Q 60 62 74 64"
    : "M 46 64 Q 60 68 74 64";

  const bubbleDots = mood === "thinking";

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
      }}
      aria-hidden="true"
      data-mascot-mood={mood}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          transition: "transform 0.4s ease",
          animation: mood === "happy"
            ? "mascot-bounce 0.6s ease 1"
            : mood === "thinking"
            ? "mascot-tilt 2s ease-in-out infinite"
            : "mascot-float 3s ease-in-out infinite",
        }}
      >
        {/* Body — rounded friendly shape */}
        <ellipse
          cx="60"
          cy="65"
          rx="32"
          ry="30"
          fill={c.body}
          stroke={c.outline}
          strokeWidth="2"
        />

        {/* Head */}
        <circle
          cx="60"
          cy="40"
          r="26"
          fill={c.body}
          stroke={c.outline}
          strokeWidth="2"
        />

        {/* Left ear */}
        <circle cx="34" cy="30" r="8" fill={c.body} stroke={c.outline} strokeWidth="2" />
        {/* Right ear */}
        <circle cx="86" cy="30" r="8" fill={c.body} stroke={c.outline} strokeWidth="2" />

        {/* Left eye */}
        <circle cx="50" cy={eyeY} r="4" fill={c.accent} />
        <circle cx="51" cy={eyeY - 1} r="1.5" fill="white" />

        {/* Right eye */}
        <circle cx="70" cy={eyeY} r="4" fill={c.accent} />
        <circle cx="71" cy={eyeY - 1} r="1.5" fill="white" />

        {/* Mouth */}
        <path
          d={mouthPath}
          stroke={c.accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Thinking bubble dots */}
        {bubbleDots && (
          <>
            <circle cx="88" cy="22" r="3" fill={c.accent} opacity="0.7" />
            <circle cx="96" cy="16" r="4" fill={c.accent} opacity="0.5" />
            <circle cx="104" cy="10" r="5" fill={c.accent} opacity="0.3" />
          </>
        )}

        {/* Left arm */}
        <ellipse
          cx="26"
          cy="68"
          rx="6"
          ry="14"
          fill={c.body}
          stroke={c.outline}
          strokeWidth="2"
          style={{
            transformOrigin: "26px 58px",
            transform: mood === "happy" ? "rotate(-20deg)" : mood === "thinking" ? "rotate(10deg)" : "rotate(0deg)",
            transition: "transform 0.4s ease",
          }}
        />

        {/* Right arm */}
        <ellipse
          cx="94"
          cy="68"
          rx="6"
          ry="14"
          fill={c.body}
          stroke={c.outline}
          strokeWidth="2"
          style={{
            transformOrigin: "94px 58px",
            transform: mood === "happy" ? "rotate(20deg)" : mood === "thinking" ? "rotate(-10deg)" : "rotate(0deg)",
            transition: "transform 0.4s ease",
          }}
        />

        {/* Placeholder label — swap point for owner */}
        <text
          x="60"
          y="105"
          textAnchor="middle"
          fontSize="7"
          fill={c.accent}
          fontFamily="var(--font-sans)"
          opacity="0.6"
        >
          mascot slot
        </text>
      </svg>

      <style>{`
        @keyframes mascot-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes mascot-tilt {
          0%, 100% { transform: rotate(0deg); }
          30% { transform: rotate(-4deg); }
          70% { transform: rotate(4deg); }
        }
        @keyframes mascot-bounce {
          0% { transform: scale(1); }
          30% { transform: scale(1.12) translateY(-4px); }
          60% { transform: scale(0.96) translateY(2px); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
