export default function JoinPage() {
  const appUrl = window.location.origin + import.meta.env.BASE_URL.replace(/\/$/, "");

  const features = [
    { icon: "⚡", title: "60-second lessons", desc: "AI generates a full lesson plan before the class even settles down." },
    { icon: "🎯", title: "Tailored to your class", desc: "Energy level, grade, subject, duration — every lesson fits your exact situation." },
    { icon: "📚", title: "Huge offline library", desc: "Dozens of ready-made emergency activities work with zero internet." },
    { icon: "🎤", title: "Voice Emergency mode", desc: "Describe your crisis out loud. The AI listens and builds the lesson." },
    { icon: "🧠", title: "MCQ Quiz engine", desc: "Instant multiple-choice quizzes for any topic to keep learners busy." },
    { icon: "🖨️", title: "Print & share", desc: "One tap to print, PDF, copy, or WhatsApp the lesson to a colleague." },
  ];

  const steps = [
    { n: "1", label: "Tap the panic button" },
    { n: "2", label: "AI generates your lesson" },
    { n: "3", label: "Teach with confidence" },
  ];

  return (
    <div style={{
      minHeight: "100dvh",
      backgroundColor: "#020617",
      color: "#f0f4f8",
      fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
      overflowX: "hidden",
    }}>
      <style>{`
        @keyframes glow {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        .join-btn:hover { opacity: 1 !important; transform: translateY(-1px); }
        .join-btn { transition: opacity 0.15s, transform 0.15s; }
        .feature-card:hover { border-color: rgba(240,78,35,0.4) !important; }
        .feature-card { transition: border-color 0.2s; }
      `}</style>

      <div style={{ position: "relative", textAlign: "center", padding: "64px 24px 48px", overflow: "hidden" }}>
        <div style={{
          position: "absolute", top: "-120px", left: "50%", transform: "translateX(-50%)",
          width: "500px", height: "500px", borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(240,78,35,0.18) 0%, transparent 70%)",
          pointerEvents: "none", animation: "glow 4s ease-in-out infinite",
        }} />

        <div style={{ fontSize: "13px", fontWeight: 700, color: "#F04E23", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "16px", opacity: 0.9 }}>
          For teachers, by teachers
        </div>

        <h1 style={{ fontSize: "clamp(36px, 8vw, 60px)", fontWeight: 900, lineHeight: 1.05, margin: "0 0 20px", letterSpacing: "-0.03em" }}>
          <span style={{ color: "#fff" }}>Prep</span><span style={{ color: "#F04E23" }}>Mergency</span>
          <br />
          <span style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.65em", fontWeight: 700 }}>Emergency lessons in 60 seconds</span>
        </h1>

        <p style={{ fontSize: "17px", color: "rgba(255,255,255,0.6)", maxWidth: "480px", margin: "0 auto 36px", lineHeight: 1.6 }}>
          Built for the moment the projector dies, the relief teacher doesn't pitch, or you just forgot to plan. One tap. Full lesson. Zero panic.
        </p>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", maxWidth: "300px", margin: "0 auto 48px" }}>
          <a href={appUrl} className="join-btn" style={{
            display: "block", width: "100%", padding: "16px 0",
            borderRadius: "16px", background: "linear-gradient(135deg, #F04E23, #d63e18)",
            color: "#fff", fontWeight: 800, fontSize: "17px",
            textDecoration: "none", textAlign: "center",
            boxShadow: "0 0 40px rgba(240,78,35,0.4)",
            opacity: 0.95,
          }}>
            Try it free — no account needed ⚡
          </a>
          <a href={`${appUrl}/video`} className="join-btn" style={{
            display: "block", width: "100%", padding: "14px 0",
            borderRadius: "14px", border: "1px solid rgba(240,78,35,0.3)",
            background: "rgba(240,78,35,0.08)",
            color: "#F04E23", fontWeight: 700, fontSize: "15px",
            textDecoration: "none", textAlign: "center", opacity: 0.85,
          }}>
            ▶ Watch the 60-second intro
          </a>
        </div>

        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", marginBottom: "28px", fontWeight: 500 }}>
          Built for the 10 000+ teachers who've had that "oh no" moment
        </p>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{
                  width: "28px", height: "28px", borderRadius: "50%",
                  background: "rgba(240,78,35,0.15)", border: "1px solid rgba(240,78,35,0.3)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "13px", fontWeight: 800, color: "#F04E23",
                }}>{s.n}</div>
                <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", fontWeight: 600 }}>{s.label}</span>
              </div>
              {i < steps.length - 1 && <span style={{ color: "rgba(255,255,255,0.25)", fontSize: "18px", marginLeft: "4px" }}>›</span>}
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "0 24px 64px", maxWidth: "720px", margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "22px", fontWeight: 800, marginBottom: "24px", color: "rgba(255,255,255,0.9)" }}>
          Everything you need when everything goes wrong
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
          {features.map((f, i) => (
            <div key={i} className="feature-card" style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "16px", padding: "20px 16px",
            }}>
              <div style={{ fontSize: "28px", marginBottom: "10px" }}>{f.icon}</div>
              <div style={{ fontSize: "14px", fontWeight: 700, color: "#fff", marginBottom: "6px" }}>{f.title}</div>
              <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ textAlign: "center", padding: "32px 24px 48px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.25)", margin: "0 0 10px" }}>
          © 2026 PrepMergency. No learner data collected.
        </p>
        <a
          href={`${appUrl}/docs`}
          style={{
            fontSize: "13px", color: "rgba(255,255,255,0.35)", fontWeight: 600,
            textDecoration: "underline", textDecorationColor: "rgba(255,255,255,0.15)",
          }}
        >
          📖 User Guide
        </a>
      </div>
    </div>
  );
}
