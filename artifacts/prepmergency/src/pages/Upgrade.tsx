import { useState, useEffect } from "react";

const FALLBACK_ORIGIN = "https://lesson-generator.replit.app";
const APP_ORIGIN = typeof window !== "undefined" ? window.location.origin : FALLBACK_ORIGIN;
const RETURN_URL = `${APP_ORIGIN}/payment-success.html`;
const CANCEL_URL = `${APP_ORIGIN}/payment-cancel.html`;
const NOTIFY_URL = `${APP_ORIGIN}/api/payfast/notify`;

interface PayFastConfig {
  sandbox: boolean;
  merchantId: string;
  actionUrl: string;
  amount: string;
}

const DEFAULT_CONFIG: PayFastConfig = {
  sandbox: false,
  merchantId: "10010820",
  actionUrl: "https://payment.payfast.io/eng/process",
  amount: "365",
};

const FEATURES = [
  { icon: "⚡", label: "Unlimited AI lesson generation" },
  { icon: "🎤", label: "Voice Emergency — speak your crisis" },
  { icon: "🧠", label: "Galaxy MCQ multiplayer quiz engine" },
  { icon: "🎯", label: "All 26 offline Missions — no internet needed" },
  { icon: "📚", label: "Full lesson library & community access" },
  { icon: "🔄", label: "Lifetime updates included" },
];

interface UpgradeProps {
  onBack: () => void;
}

export default function Upgrade({ onBack }: UpgradeProps) {
  const [config, setConfig] = useState<PayFastConfig>(DEFAULT_CONFIG);
  const [configLoading, setConfigLoading] = useState(true);

  useEffect(() => {
    fetch("/api/payfast/config")
      .then(r => r.json())
      .then((data: PayFastConfig) => setConfig(data))
      .catch(() => {})
      .finally(() => setConfigLoading(false));
  }, []);

  return (
    <div style={{
      minHeight: "calc(100dvh - 65px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "24px 20px 40px",
      background: "hsl(var(--background))",
    }}>
      <style>{`
        @keyframes upgradeGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255,60,0,0.4), 0 8px 32px rgba(255,60,0,0.25); }
          50% { box-shadow: 0 0 0 10px rgba(255,60,0,0), 0 8px 32px rgba(255,60,0,0.25); }
        }
        .payfast-btn-wrap { display: flex; justify-content: center; }
        .payfast-btn-wrap input[type="image"] {
          width: 100%;
          max-width: 280px;
          border-radius: 12px;
          cursor: pointer;
          animation: upgradeGlow 2.4s ease-in-out infinite;
          transition: transform 0.12s;
        }
        .payfast-btn-wrap input[type="image"]:active { transform: scale(0.97); }
      `}</style>

      {/* Back button */}
      <button
        onClick={onBack}
        style={{
          alignSelf: "flex-start",
          background: "none",
          border: "none",
          color: "hsl(var(--muted-foreground))",
          fontSize: "14px",
          fontWeight: 600,
          cursor: "pointer",
          padding: "4px 0",
          marginBottom: "20px",
          WebkitTapHighlightColor: "transparent",
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        ← Back
      </button>

      {/* Sandbox mode banner */}
      {config.sandbox && (
        <div style={{
          width: "100%",
          maxWidth: "360px",
          background: "hsl(45 100% 40% / 0.15)",
          border: "2px dashed hsl(45 100% 50%)",
          borderRadius: "12px",
          padding: "10px 16px",
          marginBottom: "16px",
          textAlign: "center",
        }}>
          <span style={{ fontSize: "14px", fontWeight: 700, color: "hsl(45 100% 60%)" }}>
            🧪 SANDBOX TEST MODE — no real money charged
          </span>
          <p style={{ fontSize: "13px", color: "hsl(45 100% 50%)", margin: "4px 0 0", opacity: 0.85 }}>
            Use PayFast test card: 4000 0000 0000 0002 · Any future date · CVV 123
          </p>
        </div>
      )}

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "24px" }}>
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          background: "linear-gradient(135deg, hsl(var(--primary)/0.15), hsl(var(--primary)/0.05))",
          border: "1px solid hsl(var(--primary)/0.25)",
          borderRadius: "20px",
          padding: "4px 14px",
          marginBottom: "14px",
        }}>
          <span style={{ fontSize: "13px" }}>⭐</span>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "hsl(var(--primary))", letterSpacing: "0.04em" }}>
            PrepMergency Pro
          </span>
        </div>

        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(26px, 7vw, 34px)",
          fontWeight: 800,
          lineHeight: 1.05,
          margin: "0 0 8px",
          letterSpacing: "-0.03em",
        }}>
          Never get caught
          <br />
          <span style={{ color: "hsl(var(--primary))" }}>unprepared again.</span>
        </h1>
        <p style={{
          color: "hsl(var(--muted-foreground))",
          fontSize: "14px",
          lineHeight: 1.5,
          maxWidth: "300px",
          margin: "0 auto",
        }}>
          One payment. Full access. Every feature. Forever.*
        </p>
      </div>

      {/* Price card */}
      <div style={{
        width: "100%",
        maxWidth: "360px",
        background: "linear-gradient(160deg, hsl(var(--card)) 0%, hsl(211 50% 11%) 100%)",
        border: "1px solid hsl(var(--primary)/0.3)",
        borderRadius: "20px",
        padding: "24px",
        marginBottom: "20px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Ambient glow */}
        <div style={{
          position: "absolute",
          top: "-40px", right: "-40px",
          width: "180px", height: "180px",
          borderRadius: "50%",
          background: "radial-gradient(ellipse, hsl(var(--primary)/0.12) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        {/* Price */}
        <div style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginBottom: "4px" }}>
            <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "18px", fontWeight: 600 }}>~$</span>
            <span style={{
              fontFamily: "var(--font-display)",
              fontSize: "56px",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1,
            }}>20</span>
            <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "14px", alignSelf: "center" }}>/ year</span>
          </div>
          <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: 0 }}>
            Billed in ZAR · pay in your local currency via PayFast multi-currency
          </p>
        </div>

        {/* Feature list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
          {FEATURES.map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{
                width: "28px", height: "28px",
                borderRadius: "8px",
                background: "hsl(var(--primary)/0.1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "14px", flexShrink: 0,
              }}>{f.icon}</span>
              <span style={{ fontSize: "13px", color: "hsl(var(--foreground))", fontWeight: 500 }}>{f.label}</span>
              <span style={{ marginLeft: "auto", color: "#22c55e", fontSize: "14px" }}>✓</span>
            </div>
          ))}
        </div>

        {/* PayFast Buy Now form */}
        {!configLoading && (
          <form
            name="PayFastPayNowForm"
            action={config.actionUrl}
            method="post"
            className="payfast-btn-wrap"
          >
            <input required type="hidden" name="cmd" value="_paynow" />
            <input required type="hidden" name="receiver" value={config.merchantId} />
            <input type="hidden" name="return_url" value={RETURN_URL} />
            <input type="hidden" name="cancel_url" value={CANCEL_URL} />
            <input type="hidden" name="notify_url" value={NOTIFY_URL} />
            <input required type="hidden" name="amount" value={config.amount} />
            <input required type="hidden" name="item_name" value="PrepMergency - One Year Full Access" />
            <input type="hidden" name="item_description" value="This purchase allows you to gain full access to the service for one whole year." />
            <input
              type="image"
              src="https://my.payfast.io/images/buttons/BuyNow/Dark-Large-BuyNow.png"
              alt="Buy Now"
              title="Buy Now with Payfast"
            />
          </form>
        )}
        {configLoading && (
          <div style={{ textAlign: "center", padding: "16px", color: "hsl(var(--muted-foreground))", fontSize: "13px" }}>
            Loading payment…
          </div>
        )}
      </div>

      {/* Trust signals */}
      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: "20px",
        marginBottom: "16px",
        flexWrap: "wrap",
      }}>
        {[
          { icon: "🔒", text: "Secure checkout" },
          { icon: "💳", text: "Visa & Mastercard" },
          { icon: "✅", text: "Instant access" },
        ].map((t, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: "5px",
            fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 600,
          }}>
            <span>{t.icon}</span><span>{t.text}</span>
          </div>
        ))}
      </div>

      <p style={{
        fontSize: "13px",
        color: "hsl(var(--muted-foreground))",
        opacity: 0.5,
        textAlign: "center",
        maxWidth: "300px",
        lineHeight: 1.5,
      }}>
        *1-year access for the purchasing teacher. No auto-renewal.
        All transactions processed securely by PayFast.
        {config.sandbox && " [SANDBOX — test mode active]"}
      </p>
    </div>
  );
}
