interface ShareRowProps {
  message?: string;
  url?: string;
  compact?: boolean;
}

const DEFAULT_MSG = "Just used PrepMergency to save my lesson in 60 seconds 🚨";
const DEFAULT_URL = "https://lesson-generator.replit.app";

export default function ShareRow({ message = DEFAULT_MSG, url = DEFAULT_URL, compact = false }: ShareRowProps) {
  const encodedMsg = encodeURIComponent(message);
  const encodedUrl = encodeURIComponent(url);

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "PrepMergency", text: message, url });
        return;
      } catch {
      }
    }
  };

  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer,width=600,height=400");

  const buttons = [
    {
      label: "WhatsApp",
      color: "#25D366",
      bg: "rgba(37,211,102,0.1)",
      border: "rgba(37,211,102,0.25)",
      icon: "💬",
      href: `https://api.whatsapp.com/send?text=${encodedMsg}%20${encodedUrl}`,
    },
    {
      label: "Facebook",
      color: "#1877F2",
      bg: "rgba(24,119,242,0.1)",
      border: "rgba(24,119,242,0.25)",
      icon: "👥",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      label: "X",
      color: "hsl(var(--foreground))",
      bg: "hsl(var(--card))",
      border: "hsl(var(--border))",
      icon: "𝕏",
      href: `https://twitter.com/intent/tweet?text=${encodedMsg}&url=${encodedUrl}`,
    },
  ];

  const copyLink = () => {
    try {
      navigator.clipboard.writeText(url);
      const el = document.getElementById("pm-copy-btn");
      if (el) { el.textContent = "✓ Copied!"; setTimeout(() => { if (el) el.textContent = "Copy link"; }, 2000); }
    } catch {}
  };

  if (compact) {
    return (
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" }}>
        {navigator.share && (
          <button onClick={handleNativeShare} style={btnStyle("#F04E23", "rgba(240,78,35,0.12)", "rgba(240,78,35,0.3)")}>
            Share ⚡
          </button>
        )}
        {buttons.map(b => (
          <button key={b.label} onClick={() => open(b.href)} style={btnStyle(b.color, b.bg, b.border)}>
            {compact ? b.icon : b.label}
          </button>
        ))}
        <button id="pm-copy-btn" onClick={copyLink} style={btnStyle("hsl(var(--muted-foreground))", "hsl(var(--card))", "hsl(var(--border))")}>
          Copy link
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", gap: "7px", flexWrap: "wrap", justifyContent: "center" }}>
      {typeof navigator !== "undefined" && navigator.share && (
        <button onClick={handleNativeShare} style={{
          padding: "7px 14px", borderRadius: "10px",
          border: "1px solid rgba(240,78,35,0.3)", background: "rgba(240,78,35,0.1)", color: "#F04E23",
          fontWeight: 700, fontSize: "12px", cursor: "pointer",
          WebkitTapHighlightColor: "transparent",
          display: "flex", alignItems: "center", gap: "5px",
        }}>
          <span>⚡</span> Share
        </button>
      )}
      {buttons.map(b => (
        <button key={b.label} onClick={() => open(b.href)} style={{
          padding: "7px 14px", borderRadius: "10px",
          border: `1px solid ${b.border}`, background: b.bg, color: b.color,
          fontWeight: 700, fontSize: "12px", cursor: "pointer",
          WebkitTapHighlightColor: "transparent",
          display: "flex", alignItems: "center", gap: "5px",
        }}>
          <span>{b.icon}</span> {b.label}
        </button>
      ))}
      <button id="pm-copy-btn" onClick={copyLink} style={{
        padding: "7px 14px", borderRadius: "10px",
        border: "1px solid hsl(var(--border))", background: "hsl(var(--card))", color: "hsl(var(--muted-foreground))",
        fontWeight: 700, fontSize: "12px", cursor: "pointer",
        WebkitTapHighlightColor: "transparent",
      }}>
        Copy link
      </button>
    </div>
  );
}

function btnStyle(color: string, bg: string, border: string) {
  return {
    padding: "6px 12px", borderRadius: "9px",
    border: `1px solid ${border}`, background: bg, color,
    fontWeight: 700, fontSize: "11px", cursor: "pointer" as const,
    WebkitTapHighlightColor: "transparent" as unknown as string,
  };
}
