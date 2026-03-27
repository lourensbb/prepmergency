import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface ReferralStats {
  referralCode: string;
  referralLink: string;
  referralCount: number;
}

export default function ReferralCard() {
  const { user, session } = useAuth();
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied">("idle");

  useEffect(() => {
    if (!user || !session?.token) return;
    fetch(`${API_BASE}/api/auth/referral-stats`, {
      headers: { Authorization: `Bearer ${session.token}` },
    })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.referralCode) setStats(d); })
      .catch(() => {});
  }, [user, session]);

  if (!user || !stats) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(stats.referralLink).then(() => {
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 2500);
    }).catch(() => {});
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `I've been using PrepMergency to generate emergency lessons in 60 seconds 🚨 Try it free: ${stats.referralLink}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div style={{
      background: "linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--card-gradient-to)) 100%)",
      border: "1px solid hsl(var(--primary) / 0.25)",
      borderRadius: "16px",
      padding: "14px 14px 12px",
      width: "100%",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
          <span style={{ display: "inline-flex", alignItems: "center" }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="7" width="12" height="8" rx="2" fill="hsl(var(--primary))" opacity="0.7"/>
              <rect x="5" y="5" width="6" height="2" rx="1" fill="hsl(var(--primary))"/>
              <rect x="7" y="3" width="2" height="10" rx="1" fill="hsl(var(--primary))" opacity="0.6"/>
            </svg>
          </span>
          <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "hsl(var(--foreground))" }}>
            Refer a teacher
          </p>
        </div>
        {stats.referralCount > 0 && (
          <div style={{
            background: "hsl(var(--primary)/0.12)",
            border: "1px solid hsl(var(--primary)/0.2)",
            borderRadius: "20px", padding: "2px 9px",
            fontSize: "13px", fontWeight: 700, color: "hsl(var(--primary))",
          }}>
            {stats.referralCount} {stats.referralCount === 1 ? "referral" : "referrals"}
          </div>
        )}
      </div>

      <p style={{ margin: "0 0 10px", fontSize: "11.5px", color: "hsl(var(--muted-foreground))", lineHeight: 1.5 }}>
        Share your link — when a colleague signs up, you both earn <strong style={{ color: "hsl(var(--foreground))" }}>+5 bonus lessons</strong>.
      </p>

      {/* Referral link box */}
      <div style={{
        display: "flex", gap: "6px", alignItems: "stretch", marginBottom: "8px",
      }}>
        <div style={{
          flex: 1, minWidth: 0,
          background: "hsl(var(--background))",
          border: "1px solid hsl(var(--border))",
          borderRadius: "10px",
          padding: "6px 10px",
          fontSize: "13px",
          color: "hsl(var(--muted-foreground))",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          display: "flex",
          alignItems: "center",
        }}>
          {stats.referralLink}
        </div>
        <button
          onClick={handleCopy}
          style={{
            padding: "6px 12px",
            borderRadius: "10px",
            border: "none",
            background: copyState === "copied" ? "hsl(142 71% 45%)" : "hsl(var(--primary))",
            color: "#fff",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
            flexShrink: 0,
            transition: "background 0.2s",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          {copyState === "copied" ? "✓ Copied!" : "Copy"}
        </button>
      </div>

      {/* Share row */}
      <div style={{ display: "flex", gap: "6px" }}>
        <button
          onClick={handleWhatsApp}
          style={{
            flex: 1,
            padding: "7px",
            borderRadius: "10px",
            border: "1px solid rgba(37,211,102,0.25)",
            background: "rgba(37,211,102,0.08)",
            color: "#25D366",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "4px",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          💬 WhatsApp
        </button>
        <button
          onClick={handleCopy}
          style={{
            flex: 1,
            padding: "7px",
            borderRadius: "10px",
            border: "1px solid hsl(var(--border))",
            background: "hsl(var(--card))",
            color: "hsl(var(--muted-foreground))",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "4px",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          🔗 Copy link
        </button>
      </div>
    </div>
  );
}
