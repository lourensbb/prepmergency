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
  monthlyAmount: string;
  monthlyItemName: string;
  monthlyRecurringAmount: string;
  monthlyFrequency: string;
  monthlyCycles: string;
  monthlySubscriptionType: string;
  annualAmount: string;
  annualItemName: string;
  annualRecurringAmount: string;
  annualFrequency: string;
  annualCycles: string;
  annualSubscriptionType: string;
  lifetimeAmount: string;
  lifetimeItemName: string;
}

interface LifetimeSlots {
  total: number;
  claimed: number;
  remaining: number;
}

const DEFAULT_CONFIG: PayFastConfig = {
  sandbox: false,
  merchantId: "10010820",
  actionUrl: "https://payment.payfast.io/eng/process",
  monthlyAmount: "79.00",
  monthlyItemName: "PrepMergency Monthly Subscription",
  monthlyRecurringAmount: "79.00",
  monthlyFrequency: "3",
  monthlyCycles: "0",
  monthlySubscriptionType: "1",
  annualAmount: "599.00",
  annualItemName: "PrepMergency - One Year Full Access",
  annualRecurringAmount: "599.00",
  annualFrequency: "6",
  annualCycles: "0",
  annualSubscriptionType: "1",
  lifetimeAmount: "999.00",
  lifetimeItemName: "PrepMergency - Lifetime Access",
};

const FEATURES = [
  { label: "Unlimited AI lesson generation" },
  { label: "Voice Emergency — speak your crisis" },
  { label: "PrepMergency MCQ multiplayer quiz engine" },
  { label: "All 26 offline Missions — no internet needed" },
  { label: "Full lesson library & community access" },
  { label: "All future updates included" },
];

interface UpgradeProps {
  onBack: () => void;
}

export default function Upgrade({ onBack }: UpgradeProps) {
  const [config, setConfig] = useState<PayFastConfig>(DEFAULT_CONFIG);
  const [slots, setSlots] = useState<LifetimeSlots | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/payfast/config").then(r => r.json()).catch(() => DEFAULT_CONFIG),
      fetch("/api/payfast/lifetime-slots").then(r => r.json()).catch(() => null),
    ]).then(([cfg, sl]) => {
      setConfig(cfg as PayFastConfig);
      setSlots(sl as LifetimeSlots | null);
      setLoading(false);
    });
  }, []);

  const remaining = slots?.remaining ?? 159;

  return (
    <div style={{
      minHeight: "calc(100dvh - 65px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "24px 20px 48px",
      background: "hsl(var(--background))",
    }}>
      <style>{`
        @keyframes upgradeGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255,60,0,0.4), 0 8px 32px rgba(255,60,0,0.25); }
          50% { box-shadow: 0 0 0 10px rgba(255,60,0,0), 0 8px 32px rgba(255,60,0,0.25); }
        }
        @keyframes pulseBadge {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .payfast-btn-wrap { display: flex; justify-content: center; }
        .secondary-btn-wrap { display: flex; justify-content: center; }
        .pf-btn {
          width: 100%;
          border: none;
          border-radius: 14px;
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 16px;
          letter-spacing: 0.01em;
          cursor: pointer;
          transition: transform 0.12s, opacity 0.12s, box-shadow 0.12s;
          -webkit-tap-highlight-color: transparent;
          min-height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .pf-btn:active { transform: scale(0.97); opacity: 0.9; }
        .pf-btn-primary {
          background: linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(22 100% 52%) 100%);
          color: #fff;
          box-shadow: 0 4px 20px hsl(var(--primary)/0.45);
          animation: upgradeGlow 2.4s ease-in-out infinite;
          font-size: 17px;
          min-height: 56px;
          border-radius: 16px;
        }
        .pf-btn-secondary {
          background: hsl(var(--muted));
          color: hsl(var(--foreground));
          border: 1px solid hsl(var(--border));
        }
        .pf-btn-secondary:hover { background: hsl(var(--muted)/0.8); }
        .pf-btn-outline {
          background: transparent;
          color: hsl(var(--muted-foreground));
          border: 1px solid hsl(var(--border));
          font-size: 14px;
          min-height: 44px;
          border-radius: 12px;
        }
        .pf-btn-outline:hover { border-color: hsl(var(--foreground)/0.3); color: hsl(var(--foreground)); }
        .pf-secure-note {
          text-align: center;
          font-size: 13px;
          color: hsl(var(--muted-foreground));
          margin-top: 8px;
          opacity: 0.7;
        }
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
          maxWidth: "400px",
          background: "hsl(45 100% 40% / 0.15)",
          border: "2px dashed hsl(45 100% 50%)",
          borderRadius: "12px",
          padding: "10px 16px",
          marginBottom: "16px",
          textAlign: "center",
        }}>
          <span style={{ fontSize: "14px", fontWeight: 700, color: "hsl(45 100% 60%)" }}>
            SANDBOX TEST MODE — no real money charged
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
          Choose the plan that works for you. Cancel monthly anytime.
        </p>
      </div>

      {/* Caius upgrade nudge */}
      <div style={{
        width: "100%",
        maxWidth: "400px",
        marginBottom: "20px",
        display: "flex",
        justifyContent: "center",
      }}>
        <img
          src={`${import.meta.env.BASE_URL}caius-pointing.png`}
          alt="Caius Dent pointing — 'Look, you might have to upgrade to get that promotion!'"
          style={{
            width: "200px",
            borderRadius: "16px",
            display: "block",
            filter: "drop-shadow(0 4px 20px hsl(var(--primary)/0.25))",
          }}
        />
      </div>

      {/* ── 1. MONTHLY SUBSCRIPTION CARD ── */}
      <div style={{
        width: "100%",
        maxWidth: "400px",
        background: "hsl(var(--card))",
        border: "1px solid hsl(var(--border))",
        borderRadius: "18px",
        padding: "20px 24px",
        marginBottom: "12px",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
          <div>
            <p style={{ margin: "0 0 2px", fontSize: "15px", fontWeight: 800, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))" }}>
              Monthly Plan
            </p>
            <p style={{ margin: 0, fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>
              Full Pro access · cancel anytime
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: 0, fontSize: "22px", fontWeight: 800, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))" }}>
              R79
            </p>
            <p style={{ margin: 0, fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>/ month · ~$4.40 USD</p>
          </div>
        </div>

        {!loading ? (
          <form
            name="PayFastMonthlyForm"
            action={config.actionUrl}
            method="post"
            className="secondary-btn-wrap"
          >
            <input required type="hidden" name="cmd" value="_paynow" />
            <input required type="hidden" name="receiver" value={config.merchantId} />
            <input type="hidden" name="return_url" value={RETURN_URL} />
            <input type="hidden" name="cancel_url" value={CANCEL_URL} />
            <input type="hidden" name="notify_url" value={NOTIFY_URL} />
            <input required type="hidden" name="amount" value={config.monthlyAmount} />
            <input required type="hidden" name="item_name" value={config.monthlyItemName} />
            <input type="hidden" name="item_description" value="PrepMergency Pro monthly subscription — unlimited AI lesson generation. Auto-renews monthly." />
            <input required type="hidden" name="subscription_type" value={config.monthlySubscriptionType} />
            <input type="hidden" name="recurring_amount" value={config.monthlyRecurringAmount} />
            <input required type="hidden" name="cycles" value={config.monthlyCycles} />
            <input required type="hidden" name="frequency" value={config.monthlyFrequency} />
            <button type="submit" className="pf-btn pf-btn-outline">
              Subscribe Monthly · R79
            </button>
          </form>
        ) : (
          <div style={{ textAlign: "center", padding: "12px", color: "hsl(var(--muted-foreground))", fontSize: "13px" }}>
            Loading payment…
          </div>
        )}
      </div>

      {/* ── 2. ANNUAL CARD ── */}
      <div style={{
        width: "100%",
        maxWidth: "400px",
        background: "hsl(var(--card))",
        border: "1px solid hsl(var(--border))",
        borderRadius: "18px",
        padding: "20px 24px",
        marginBottom: "12px",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
          <div>
            <p style={{ margin: "0 0 2px", fontSize: "15px", fontWeight: 800, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))" }}>
              Annual Plan
            </p>
            <p style={{ margin: 0, fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>
              Same Pro features · auto-renews annually
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: 0, fontSize: "22px", fontWeight: 800, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))" }}>
              R599
            </p>
            <p style={{ margin: 0, fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>/ year · ~$33 USD</p>
          </div>
        </div>

        {!loading ? (
          <form
            name="PayFastAnnualForm"
            action={config.actionUrl}
            method="post"
            className="secondary-btn-wrap"
          >
            <input required type="hidden" name="cmd" value="_paynow" />
            <input required type="hidden" name="receiver" value={config.merchantId} />
            <input type="hidden" name="return_url" value={RETURN_URL} />
            <input type="hidden" name="cancel_url" value={CANCEL_URL} />
            <input type="hidden" name="notify_url" value={NOTIFY_URL} />
            <input required type="hidden" name="amount" value={config.annualAmount} />
            <input required type="hidden" name="item_name" value={config.annualItemName} />
            <input type="hidden" name="item_description" value="Full access to PrepMergency Pro for one year — unlimited AI lesson generation and all Pro features." />
            <input required type="hidden" name="subscription_type" value={config.annualSubscriptionType} />
            <input type="hidden" name="recurring_amount" value={config.annualRecurringAmount} />
            <input required type="hidden" name="cycles" value={config.annualCycles} />
            <input required type="hidden" name="frequency" value={config.annualFrequency} />
            <button type="submit" className="pf-btn pf-btn-secondary">
              Subscribe Annually · R599
            </button>
          </form>
        ) : (
          <div style={{ textAlign: "center", padding: "12px", color: "hsl(var(--muted-foreground))", fontSize: "13px" }}>
            Loading payment…
          </div>
        )}
      </div>

      {/* ── 3. LIFETIME HERO CARD ── */}
      <div style={{
        width: "100%",
        maxWidth: "400px",
        background: "linear-gradient(160deg, hsl(var(--card)) 0%, hsl(30 30% 9%) 100%)",
        border: "2px solid hsl(var(--primary)/0.5)",
        borderRadius: "22px",
        padding: "24px",
        marginBottom: "20px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Ambient glow */}
        <div style={{
          position: "absolute",
          top: "-40px", right: "-40px",
          width: "200px", height: "200px",
          borderRadius: "50%",
          background: "radial-gradient(ellipse, hsl(var(--primary)/0.14) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        {/* BEST VALUE badge */}
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          background: "hsl(var(--primary))",
          color: "#fff",
          borderRadius: "20px",
          padding: "3px 12px",
          fontSize: "13px",
          fontWeight: 800,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          marginBottom: "12px",
          animation: "pulseBadge 2.5s ease-in-out infinite",
        }}>
          Best Value
        </div>

        {/* Countdown */}
        <div style={{
          background: "hsl(var(--primary)/0.1)",
          border: "1px solid hsl(var(--primary)/0.3)",
          borderRadius: "10px",
          padding: "8px 12px",
          marginBottom: "16px",
          textAlign: "center",
        }}>
          <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "hsl(var(--primary))" }}>
            Only <strong style={{ fontSize: "18px" }}>{remaining}</strong> lifetime accesses remaining
          </p>
          <p style={{ margin: "2px 0 0", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
            Once they're gone, Lifetime won't be offered again
          </p>
        </div>

        {/* Price */}
        <div style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginBottom: "4px" }}>
            <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "20px", fontWeight: 600 }}>R</span>
            <span style={{
              fontFamily: "var(--font-display)",
              fontSize: "64px",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1,
            }}>999</span>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ color: "#22c55e", fontSize: "13px", fontWeight: 700, textDecoration: "line-through", opacity: 0.8 }}>R1 800/yr</span>
              <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px" }}>one-time · forever</span>
            </div>
          </div>
          <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: 0 }}>
            ~$55 USD · pay via PayFast · all currencies accepted
          </p>
        </div>

        {/* Feature list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "9px", marginBottom: "24px" }}>
          {FEATURES.map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{
                width: "28px", height: "28px",
                borderRadius: "8px",
                background: "hsl(var(--primary)/0.1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "12px", fontWeight: 800, color: "hsl(var(--primary))", flexShrink: 0,
              }}>{i + 1}</span>
              <span style={{ fontSize: "13px", color: "hsl(var(--foreground))", fontWeight: 500 }}>{f.label}</span>
              <span style={{ marginLeft: "auto", color: "#22c55e", fontSize: "14px" }}>✓</span>
            </div>
          ))}
        </div>

        {/* PayFast Lifetime Buy Now form */}
        {!loading ? (
          <>
            <form
              name="PayFastLifetimeForm"
              action={config.actionUrl}
              method="post"
              className="payfast-btn-wrap"
            >
              <input required type="hidden" name="cmd" value="_paynow" />
              <input required type="hidden" name="receiver" value={config.merchantId} />
              <input type="hidden" name="return_url" value={RETURN_URL} />
              <input type="hidden" name="cancel_url" value={CANCEL_URL} />
              <input type="hidden" name="notify_url" value={NOTIFY_URL} />
              <input required type="hidden" name="amount" value={config.lifetimeAmount} />
              <input required type="hidden" name="item_name" value={config.lifetimeItemName} />
              <input type="hidden" name="item_description" value="Permanent lifetime access to PrepMergency Pro — all features, all future updates, forever." />
              <button type="submit" className="pf-btn pf-btn-primary">
                Get Lifetime Access · R999
              </button>
            </form>
            <p className="pf-secure-note">Secured by PayFast · One-time payment · No recurring charges</p>
          </>
        ) : (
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
          { text: "Secure checkout" },
          { text: "Visa & Mastercard" },
          { text: "Instant access" },
        ].map((t, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: "5px",
            fontSize: "13px", color: "hsl(var(--muted-foreground))", fontWeight: 600,
          }}>
            <span>{t.text}</span>
          </div>
        ))}
      </div>

      <p style={{
        fontSize: "13px",
        color: "hsl(var(--muted-foreground))",
        opacity: 0.5,
        textAlign: "center",
        maxWidth: "320px",
        lineHeight: 1.5,
        margin: 0,
      }}>
        Monthly plan auto-renews each month. Annual plan grants 1-year access. Lifetime plan is permanent.
        All transactions processed securely by PayFast.
        {config.sandbox && " [SANDBOX — test mode active]"}
      </p>
    </div>
  );
}
