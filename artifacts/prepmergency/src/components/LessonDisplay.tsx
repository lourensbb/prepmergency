import { useEffect, useState } from "react";
import type { LessonPlan } from "@workspace/api-client-react";
import { Clock, CheckCircle2, Info, Mic, Shield, Zap } from "lucide-react";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface LessonDisplayProps {
  plan: LessonPlan;
}

const stageStyle = (visible: boolean): React.CSSProperties => ({
  opacity: visible ? 1 : 0,
  transform: visible ? "translateY(0)" : "translateY(14px)",
  transition: "opacity 0.45s ease, transform 0.45s ease",
});

export function LessonDisplay({ plan }: LessonDisplayProps) {
  const [stageVisible, setStageVisible] = useState(1);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistState, setWaitlistState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const TIPS_LS_KEY = `prepmergency_tips_${plan.title}`;
  const cachedTipsRaw = localStorage.getItem(TIPS_LS_KEY);
  const cachedTips: string[] | null = cachedTipsRaw ? JSON.parse(cachedTipsRaw) : null;
  const [claudeTips, setClaudeTips] = useState<string[] | null>(cachedTips);
  const [tipsExpanded, setTipsExpanded] = useState(!!cachedTips);
  const [tipLoading, setTipLoading] = useState(false);

  useEffect(() => {
    setStageVisible(1);
    const t2 = setTimeout(() => setStageVisible(2), 600);
    const t3 = setTimeout(() => setStageVisible(3), 600 + 800);
    const t4 = setTimeout(() => setStageVisible(4), 600 + 800 + 500);
    return () => { clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [plan.lessonId ?? plan.title]);

  const fetchClaudeTips = async () => {
    if (tipLoading || claudeTips) { setTipsExpanded(true); return; }
    setTipLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/teaching-tips`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonTitle: plan.title,
          category: plan.category,
          learningOutcome: plan.learningOutcome,
        }),
      });
      const data = await res.json();
      if (data.tips?.length) {
        setClaudeTips(data.tips);
        setTipsExpanded(true);
        localStorage.setItem(TIPS_LS_KEY, JSON.stringify(data.tips));
      }
    } catch {}
    setTipLoading(false);
  };

  const handleWaitlistSubmit = async () => {
    if (!waitlistEmail.trim()) return;
    setWaitlistState("loading");
    try {
      const res = await fetch(`${API_BASE}/api/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: waitlistEmail.trim(), source: "lesson" }),
      });
      setWaitlistState(res.ok ? "done" : "error");
    } catch {
      setWaitlistState("error");
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-4">
      <style>{`
        @keyframes ldFadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* ══════ STAGE 1 — Title + Tags + Script + Authority Tip (instant) ══════ */}
      <div style={{ animation: "ldFadeUp 0.45s ease both" }}>
        {/* Title */}
        <div className="text-center pb-2">
          <p className="text-sm font-semibold tracking-widest uppercase text-primary mb-2">Your Emergency Plan</p>
          <h2 className="text-3xl md:text-4xl font-display font-black text-foreground leading-tight">
            {plan.title}
          </h2>
          {/* Subject / materials tags */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px", marginTop: "10px" }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "4px",
              fontSize: "13px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase",
              color: "hsl(var(--primary))",
              background: "hsl(var(--primary)/0.1)",
              border: "1px solid hsl(var(--primary)/0.25)",
              borderRadius: "20px", padding: "3px 10px",
            }}>
              📚 {plan.category}
            </span>
            {plan.materialsNeeded && (
              <span style={{
                display: "inline-flex", alignItems: "center", gap: "4px",
                fontSize: "13px", fontWeight: 600, letterSpacing: "0.03em",
                color: "hsl(var(--muted-foreground))",
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "20px", padding: "3px 10px",
              }}>
                🖊️ {plan.materialsNeeded}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Opening Script */}
      <div style={{ animation: "ldFadeUp 0.45s ease 0.08s both" }}>
        <div className="bg-primary text-primary-foreground rounded-2xl p-6 shadow-xl shadow-primary/30">
          <div className="flex items-center gap-2 mb-3 opacity-80">
            <Mic className="w-4 h-4" />
            <span className="text-sm font-bold tracking-wider uppercase">Say This Now — Word for Word</span>
          </div>
          <blockquote className="text-lg md:text-xl leading-relaxed font-medium">
            "{plan.openingScript}"
          </blockquote>
        </div>
      </div>

      {/* Authority Tip */}
      <div style={{ animation: "ldFadeUp 0.45s ease 0.16s both" }}>
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-5 flex gap-4">
          <div className="flex-shrink-0 w-9 h-9 bg-amber-400 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider mb-1">Authority Tip</p>
            <p className="text-foreground/80 text-sm leading-relaxed">{plan.authorityTip}</p>
          </div>
        </div>
      </div>

      {/* Stage 1 → 2 separator */}
      <div style={{
        ...stageStyle(stageVisible >= 2),
        height: "1px",
        background: "linear-gradient(to right, transparent, hsl(var(--border)), transparent)",
        margin: "4px 0",
      }} />

      {/* ══════ STAGE 2 — Teacher Instructions (+600ms) ══════ */}
      <div style={stageStyle(stageVisible >= 2)}>
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <h3 className="font-display font-bold text-lg text-foreground mb-5">What To Do</h3>
          <ol className="space-y-4">
            {plan.teacherInstructions.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <p className="text-foreground/85 leading-snug text-[15px]">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* ══════ STAGE 3 — Timing + Extension (+1400ms) ══════ */}
      <div style={stageStyle(stageVisible >= 3)}>
        <div className="grid sm:grid-cols-2 gap-4">
          {/* Timeline */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-primary" />
              <h3 className="font-display font-bold text-base text-foreground">Timing</h3>
            </div>
            <div className="space-y-3">
              {plan.timingBreakdown.map((seg, i) => (
                <div key={i} className="flex gap-3 text-sm">
                  <span className="flex-shrink-0 font-bold text-primary w-12 tabular-nums">{seg.duration}</span>
                  <div>
                    <span className="font-semibold text-foreground/60 block text-xs uppercase tracking-wider">{seg.phase}</span>
                    <span className="text-foreground/75">{seg.activity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Extension */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-primary" />
              <h3 className="font-display font-bold text-base text-foreground">If They Finish Early</h3>
            </div>
            <p className="text-foreground/75 text-sm leading-relaxed">{plan.extension}</p>

            <div className="mt-5 pt-4 border-t border-border">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <h4 className="font-semibold text-sm text-foreground">Learner Output</h4>
              </div>
              <p className="text-foreground/70 text-sm leading-relaxed">{plan.learnerOutput}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ══════ STAGE 4 — Controls + Why It Works + Claude Tips + Share/Waitlist (+1900ms) ══════ */}
      <div style={stageStyle(stageVisible >= 4)}>

        {/* Why It Works */}
        <div className="flex gap-3 px-1 pb-2">
          <Info className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
          <p className="text-muted-foreground text-sm leading-relaxed">{plan.whyItWorks}</p>
        </div>

        {/* Claude Teaching Tips */}
        <div style={{
          background: "linear-gradient(145deg, hsl(252 50% 12%) 0%, hsl(252 50% 9%) 100%)",
          border: "1.5px solid hsl(252 60% 35% / 0.5)",
          borderRadius: "16px",
          padding: "16px",
          position: "relative",
          overflow: "hidden",
          marginBottom: "16px",
        }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: "linear-gradient(90deg, #818cf8, #a78bfa)" }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: claudeTips && tipsExpanded ? "12px" : "0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "16px" }}>✨</span>
              <span style={{ fontSize: "13px", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#818cf8" }}>
                Teaching Tips
              </span>
              <span style={{ fontSize: "13px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: "#a78bfa", background: "hsl(252 60% 25% / 0.5)", padding: "2px 7px", borderRadius: "8px" }}>
                Powered by Claude
              </span>
            </div>
            {claudeTips && (
              <button
                onClick={() => setTipsExpanded(prev => !prev)}
                style={{
                  background: "none", border: "none",
                  color: "#a78bfa", fontSize: "13px", fontWeight: 600,
                  cursor: "pointer", padding: "2px 6px",
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                {tipsExpanded ? "▲ Hide" : "▼ Show"}
              </button>
            )}
          </div>

          {claudeTips && tipsExpanded ? (
            <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
              {claudeTips.map((tip, i) => (
                <li key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <span style={{
                    flexShrink: 0,
                    width: "20px", height: "20px",
                    borderRadius: "50%",
                    background: "hsl(252 60% 30% / 0.6)",
                    color: "#c4b5fd",
                    fontSize: "13px", fontWeight: 800,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>{i + 1}</span>
                  <p style={{ margin: 0, color: "hsl(var(--foreground)/0.85)", fontSize: "13px", lineHeight: 1.6 }}>
                    {tip}
                  </p>
                </li>
              ))}
            </ol>
          ) : !claudeTips ? (
            <button
              onClick={fetchClaudeTips}
              disabled={tipLoading}
              style={{
                width: "100%",
                height: "40px",
                borderRadius: "10px",
                border: "1px solid hsl(252 60% 40% / 0.4)",
                background: tipLoading ? "hsl(252 60% 20% / 0.5)" : "hsl(252 60% 25% / 0.4)",
                color: "#c4b5fd",
                fontSize: "13px",
                fontWeight: 600,
                cursor: tipLoading ? "default" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                WebkitTapHighlightColor: "transparent",
                transition: "background 0.15s",
                marginTop: "10px",
              }}
            >
              {tipLoading ? <>✨ Claude is thinking…</> : <>✨ Get 3 teaching tips from Claude</>}
            </button>
          ) : null}
        </div>

        {/* Share + Waitlist */}
        <div
          className="border border-border rounded-2xl p-5"
          style={{ background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(211 50% 12%) 100%)" }}
        >
          <p style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", marginBottom: "10px" }}>
            Know another teacher who needs this?
          </p>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => {
                const text = encodeURIComponent(
                  `⚡ Just used PrepMergency to save my class in 60 seconds!\n\n"${plan.title}" — an AI-generated emergency lesson, paper and pens only.\n\nTry it FREE 👉 ${window.location.origin}`
                );
                window.open(`https://wa.me/?text=${text}`, "_blank", "noopener");
              }}
              style={{
                flex: 1,
                height: "44px",
                borderRadius: "12px",
                border: "none",
                background: "linear-gradient(160deg, #25D366, #128C7E)",
                color: "#fff",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                WebkitTapHighlightColor: "transparent",
                boxShadow: "0 4px 14px rgba(37,211,102,0.35)",
              }}
              aria-label="Share on WhatsApp"
            >
              <span style={{ fontSize: "17px" }}>💬</span> WhatsApp
            </button>
            <button
              onClick={async () => {
                const url = window.location.origin;
                try {
                  await navigator.clipboard.writeText(url);
                  alert("Link copied!");
                } catch {
                  prompt("Copy this link:", url);
                }
              }}
              style={{
                flex: 1,
                height: "44px",
                borderRadius: "12px",
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--card))",
                color: "hsl(var(--foreground))",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                WebkitTapHighlightColor: "transparent",
              }}
              aria-label="Copy share link"
            >
              <span style={{ fontSize: "15px" }}>🔗</span> Copy link
            </button>
          </div>

          {/* Waitlist CTA */}
          <div style={{ marginTop: "12px", borderTop: "1px solid hsl(var(--border))", paddingTop: "12px" }}>
            {waitlistState === "done" ? (
              <p style={{ fontSize: "13px", color: "#22c55e", fontWeight: 600, textAlign: "center" }}>
                ✅ You're on the list! We'll keep you posted.
              </p>
            ) : (
              <>
                <p style={{ fontSize: "13px", fontWeight: 700, color: "hsl(var(--foreground))", marginBottom: "3px", textAlign: "center" }}>
                  💌 Want more lessons like this?
                </p>
                <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", marginBottom: "10px", textAlign: "center" }}>
                  Get notified when new lesson packs drop.
                </p>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="email"
                    value={waitlistEmail}
                    onChange={e => setWaitlistEmail(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") handleWaitlistSubmit(); }}
                    placeholder="your@email.com"
                    style={{
                      flex: 1,
                      height: "38px",
                      borderRadius: "10px",
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--background))",
                      color: "hsl(var(--foreground))",
                      fontSize: "13px",
                      padding: "0 12px",
                      outline: "none",
                      fontFamily: "var(--font-sans)",
                    }}
                  />
                  <button
                    onClick={handleWaitlistSubmit}
                    disabled={waitlistState === "loading" || !waitlistEmail.trim()}
                    style={{
                      height: "38px",
                      padding: "0 12px",
                      borderRadius: "10px",
                      border: "none",
                      background: waitlistEmail.trim() && waitlistState !== "loading"
                        ? "hsl(var(--primary))" : "hsl(var(--muted))",
                      color: "#fff",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: waitlistEmail.trim() ? "pointer" : "default",
                      whiteSpace: "nowrap",
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    {waitlistState === "loading" ? "…" : "Send me updates →"}
                  </button>
                </div>
                {waitlistState === "error" && (
                  <p style={{ fontSize: "13px", color: "hsl(var(--destructive))", marginTop: "4px" }}>
                    Something went wrong. Please try again.
                  </p>
                )}
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
