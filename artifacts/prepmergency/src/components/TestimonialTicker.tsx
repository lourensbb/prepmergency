import { useEffect, useState } from "react";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const FALLBACK = [
  "Your app saved my career this week!",
  "Well done and keep up the good work.",
  "I used this when the projector died. Absolute lifesaver.",
  "Finally something built for teachers by someone who gets it.",
  "Used it three times already this term. Worth every cent.",
];

interface Comment { id: number; content: string }

export default function TestimonialTicker() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/comments/approved`)
      .then(r => r.ok ? r.json() : null)
      .then((data: Comment[] | null) => {
        if (data && data.length > 0) setComments(data);
        else setComments(FALLBACK.map((c, i) => ({ id: i, content: c })));
      })
      .catch(() => setComments(FALLBACK.map((c, i) => ({ id: i, content: c }))));
  }, []);

  useEffect(() => {
    if (comments.length <= 1) return;
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex(prev => (prev + 1) % comments.length);
        setVisible(true);
      }, 400);
    }, 5000);
    return () => clearInterval(interval);
  }, [comments]);

  if (comments.length === 0) return null;

  const current = comments[index];

  return (
    <div style={{ width: "100%", maxWidth: "360px", textAlign: "center", padding: "8px 0" }}>
      <p style={{
        fontSize: "10px", fontWeight: 700, color: "hsl(var(--primary))",
        letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 4px",
      }}>
        What teachers are saying
      </p>
      <p style={{
        fontSize: "12px", fontStyle: "italic",
        color: "hsl(var(--muted-foreground))",
        margin: 0, lineHeight: 1.5,
        opacity: visible ? 1 : 0,
        transition: "opacity 0.4s ease",
      }}>
        "{current?.content}"
      </p>
    </div>
  );
}
