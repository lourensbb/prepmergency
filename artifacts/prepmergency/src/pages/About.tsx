import { useState, useEffect } from "react";

function getApiBase(): string {
  return import.meta.env.VITE_API_BASE ?? "";
}

export default function About() {
  const appUrl = "https://lesson-generator.replit.app";
  const year = new Date().getFullYear();
  const [teacherCount, setTeacherCount] = useState<number | null>(null);
  const [salesCount, setSalesCount] = useState<number | null>(null);

  useEffect(() => {
    fetch(`${getApiBase()}/api/stats`)
      .then(r => r.json())
      .then(d => {
        if (d?.teacherCount != null) setTeacherCount(d.teacherCount);
        if (d?.salesCount != null) setSalesCount(d.salesCount);
      })
      .catch(() => {});
  }, []);

  return (
    <div style={{
      minHeight: "100dvh",
      backgroundColor: "hsl(var(--background))",
      color: "hsl(var(--foreground))",
    }}>
      <div style={{
        position: "sticky", top: 0, zIndex: 10,
        backgroundColor: "hsl(var(--card))",
        borderBottom: "1px solid hsl(var(--border))",
        padding: "14px 20px",
        display: "flex", alignItems: "center", gap: "12px",
      }}>
        <button
          onClick={() => window.history.back()}
          style={{
            background: "none", border: "none",
            color: "hsl(var(--muted-foreground))",
            cursor: "pointer", fontSize: "14px", fontWeight: 600,
            padding: "4px 8px", borderRadius: "8px",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          ← Back
        </button>
        <h1 style={{
          fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 800,
          margin: 0, letterSpacing: "-0.01em",
        }}>
          About PrepMergency
        </h1>
      </div>

      <div style={{ maxWidth: "580px", margin: "0 auto", padding: "28px 20px 60px" }}>

        {/* App identity */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div style={{
            width: "80px", height: "80px", borderRadius: "22px",
            background: "linear-gradient(145deg, hsl(22 100% 62%), hsl(8 100% 48%))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "42px", margin: "0 auto 16px",
            boxShadow: "0 8px 32px hsl(var(--primary) / 0.35)",
          }}>
            <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
              <rect x="6" y="26" width="30" height="12" rx="4" fill="hsl(var(--primary))" opacity="0.8" />
              <rect x="14" y="10" width="14" height="18" rx="7" fill="hsl(var(--primary))" />
              <rect x="18" y="4" width="6" height="8" rx="3" fill="hsl(var(--primary))" opacity="0.6" />
            </svg>
          </div>
          <h2 style={{
            fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: 800,
            margin: "0 0 6px", letterSpacing: "-0.03em",
          }}>
            <span style={{ color: "hsl(var(--foreground))" }}>Prep</span>
            <span style={{ color: "hsl(var(--primary))" }}>Mergency</span>
          </h2>
          <p style={{
            fontSize: "14px", color: "hsl(var(--muted-foreground))",
            margin: "0 0 4px", fontStyle: "italic",
          }}>
            Emergency lessons for teachers. 60 seconds. No prep needed.
          </p>
          <p style={{
            fontSize: "13px", color: "hsl(var(--muted-foreground))",
            margin: 0, opacity: 0.7,
          }}>
            Version 1.0 · {appUrl}
          </p>
        </div>

        {/* Community stats */}
        {(teacherCount !== null || salesCount !== null) && (
          <div style={{
            display: "flex", gap: "12px", marginBottom: "20px",
          }}>
            {teacherCount !== null && (
              <div style={{
                flex: 1, background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
                borderRadius: "16px", padding: "16px", textAlign: "center",
              }}>
                <div style={{ fontSize: "28px", fontWeight: 900, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))" }}>
                  {teacherCount.toLocaleString()}
                </div>
                <div style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", marginTop: "2px" }}>
                  {teacherCount === 1 ? "teacher" : "teachers"} joined
                </div>
              </div>
            )}
            {salesCount !== null && (
              <div style={{
                flex: 1, background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
                borderRadius: "16px", padding: "16px", textAlign: "center",
              }}>
                <div style={{ fontSize: "28px", fontWeight: 900, fontFamily: "var(--font-display)", color: "hsl(var(--primary))" }}>
                  {salesCount}
                </div>
                <div style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", marginTop: "2px" }}>
                  Pro {salesCount === 1 ? "member" : "members"}
                </div>
              </div>
            )}
          </div>
        )}

        {/* The story */}
        <div style={{
          background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
          borderRadius: "16px", padding: "18px", marginBottom: "20px",
        }}>
          <h3 style={{
            fontFamily: "var(--font-display)", fontSize: "15px", fontWeight: 800,
            margin: "0 0 10px", letterSpacing: "-0.01em",
          }}>
            The Story
          </h3>
          <p style={{ fontSize: "13px", lineHeight: 1.7, color: "hsl(var(--muted-foreground))", margin: 0 }}>
            PrepMergency was built for one specific moment: that split second when a teacher walks into a classroom with nothing planned and 30 learners staring at them.
          </p>
          <p style={{ fontSize: "13px", lineHeight: 1.7, color: "hsl(var(--muted-foreground))", margin: "10px 0 0" }}>
            Every teacher has been there. A last-minute call to cover a class. A lesson plan that fell apart. A subject change with no warning. PrepMergency turns those panicked moments into calm, confident ones — one tap and sixty seconds.
          </p>
        </div>

        {/* Creator */}
        <div style={{
          background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
          borderRadius: "16px", padding: "18px", marginBottom: "20px",
        }}>
          <h3 style={{
            fontFamily: "var(--font-display)", fontSize: "15px", fontWeight: 800,
            margin: "0 0 14px", letterSpacing: "-0.01em",
          }}>
            Creator
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div style={{
              width: "52px", height: "52px", borderRadius: "50%", flexShrink: 0,
              background: "linear-gradient(135deg, hsl(var(--primary)/0.3), hsl(var(--primary)/0.1))",
              border: "2px solid hsl(var(--primary)/0.3)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "22px", fontWeight: 800, color: "hsl(var(--primary))",
              fontFamily: "var(--font-display)",
            }}>
              LB
            </div>
            <div>
              <p style={{ margin: "0 0 2px", fontSize: "16px", fontWeight: 800, color: "hsl(var(--foreground))", fontFamily: "var(--font-display)" }}>
                Lourens Breytenbach
              </p>
              <p style={{ margin: "0 0 4px", fontSize: "13px", color: "hsl(var(--muted-foreground))" }}>
                Developer · South Africa
              </p>
              <a
                href="mailto:lourens@breytenbach.co.za"
                style={{ fontSize: "13px", color: "hsl(var(--primary))", textDecoration: "none", fontWeight: 600 }}
              >
                lourens@breytenbach.co.za
              </a>
            </div>
          </div>
        </div>

        {/* Key links */}
        <div style={{
          background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
          borderRadius: "16px", padding: "18px", marginBottom: "20px",
        }}>
          <h3 style={{
            fontFamily: "var(--font-display)", fontSize: "15px", fontWeight: 800,
            margin: "0 0 14px", letterSpacing: "-0.01em",
          }}>
            Links
          </h3>
          {[
            { label: "User Guide", href: `${window.location.pathname.replace(/\/about\/?$/, "")}/docs` },
            { label: "Legal & Disclaimer", href: `${window.location.pathname.replace(/\/about\/?$/, "")}/legal` },
            { label: "Community (Skool)", href: "https://www.skool.com/prepmergency-1067", external: true },
            { label: "Intro Video", href: `${window.location.pathname.replace(/\/about\/?$/, "")}/video` },
          ].map((link, i) => (
            <a
              key={i}
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "10px 0",
                borderBottom: i < 3 ? "1px solid hsl(var(--border))" : "none",
                textDecoration: "none",
                color: "hsl(var(--foreground))",
                fontSize: "14px", fontWeight: 500,
              }}
            >
              <span>{link.label}</span>
              <span style={{ color: "hsl(var(--muted-foreground))", fontSize: "16px" }}>
                {link.external ? "↗" : "→"}
              </span>
            </a>
          ))}
        </div>

        {/* Tech stack — small, humble */}
        <div style={{
          background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
          borderRadius: "16px", padding: "18px", marginBottom: "28px",
        }}>
          <h3 style={{
            fontFamily: "var(--font-display)", fontSize: "15px", fontWeight: 800,
            margin: "0 0 10px", letterSpacing: "-0.01em",
          }}>
            Built With
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {["React", "TypeScript", "Vite", "Node.js", "PostgreSQL", "OpenRouter AI", "Anthropic Claude", "Replit"].map(tech => (
              <span key={tech} style={{
                fontSize: "13px", fontWeight: 600,
                color: "hsl(var(--muted-foreground))",
                background: "hsl(var(--muted) / 0.5)",
                borderRadius: "20px", padding: "3px 10px",
                border: "1px solid hsl(var(--border))",
              }}>
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Copyright */}
        <div style={{ textAlign: "center" }}>
          <p style={{
            fontSize: "13px", fontWeight: 600,
            color: "hsl(var(--foreground))", margin: "0 0 4px",
          }}>
            © {year} Lourens Breytenbach
          </p>
          <p style={{
            fontSize: "13px", color: "hsl(var(--muted-foreground))",
            margin: "0 0 4px", opacity: 0.7,
          }}>
            All Rights Reserved.
          </p>
          <p style={{
            fontSize: "13px", color: "hsl(var(--muted-foreground))",
            margin: 0, opacity: 0.6,
          }}>
            PrepMergency is an independent product. Not affiliated with any school, district, or government body.
          </p>
        </div>
      </div>
    </div>
  );
}
