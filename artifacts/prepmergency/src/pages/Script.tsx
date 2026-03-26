import { toast, Toaster } from "sonner";

interface Scene {
  number: number;
  name: string;
  time: string;
  flowPrompt: string;
  voiceover: string;
  onScreen: string;
  mood: string;
}

const SCENES: Scene[] = [
  {
    number: 1,
    name: "The Hook",
    time: "0:00–0:12",
    flowPrompt:
      "Cinematic close-up of a visibly stressed teacher standing at the front of a noisy South African classroom. Students are restless, talking loudly. The teacher glances down at a blank lesson planner. Handheld camera, documentary style, warm but anxious lighting. Realistic, not staged.",
    voiceover:
      "It's 8:02. Your lesson plan is gone. The photocopier's broken. And 32 kids are staring at you.",
    onScreen: "8:02 AM. No plan. No prep. 32 learners waiting.",
    mood: "Urgent, relatable, slightly chaotic.",
  },
  {
    number: 2,
    name: "The Problem",
    time: "0:12–0:24",
    flowPrompt:
      "Split-screen montage: a teacher checking an empty email inbox on a phone, a broken projector with a red error screen, a substitute teacher walking into a classroom looking lost. Fast cuts, urgent music undertone. South African school setting.",
    voiceover:
      "We've all been there. Subs, tech failures, last-minute cover lessons. The moments that test every teacher.",
    onScreen: "Broken tech. Last-minute cover. Zero resources.",
    mood: "Empathetic, fast-paced, slightly humorous.",
  },
  {
    number: 3,
    name: "The Solution Reveal",
    time: "0:24–0:36",
    flowPrompt:
      "Close-up of a teacher's hand unlocking a smartphone. The screen glows orange. The teacher smiles with relief. Slow motion. Clean, confident. Modern app UI visible on screen. Warm orange and navy colour palette.",
    voiceover: "PrepMergency. Emergency lessons in 60 seconds. No prep needed.",
    onScreen:
      '"PrepMergency" (large, bold brand reveal) + "Emergency lessons. 60 seconds. No prep."',
    mood: "Relief, confidence, brand reveal moment.",
  },
  {
    number: 4,
    name: "The App in Action",
    time: "0:36–0:48",
    flowPrompt:
      "Over-the-shoulder shot of a teacher tapping through a clean mobile app UI. Selections animate on screen: Grade 9, 30 minutes, High energy. A glowing 'Generate' button is pressed. A lesson plan appears instantly. Smooth, satisfying motion.",
    voiceover: "Choose your grade, your time, your class energy. Hit generate. Done.",
    onScreen: "Grade 9 · 30 mins · High energy → Lesson ready.",
    mood: "Satisfying, fast, effortless.",
  },
  {
    number: 5,
    name: "The Features Beat",
    time: "0:48–1:00",
    flowPrompt:
      "Dynamic montage of three quick scenes: (1) a teacher using the app without Wi-Fi signal icon visible — offline mode, (2) a teacher speaking into a phone microphone describing the class, (3) a printed lesson sheet being handed out. Each scene 2–3 seconds. Energetic cuts.",
    voiceover:
      "Works offline. Voice-activated. No printing required. Just paper and pens.",
    onScreen: "Icons + labels: Offline Ready · Voice Emergency · Paper & Pen only",
    mood: "Feature showcase, upbeat, reassuring.",
  },
  {
    number: 6,
    name: "The Transformation",
    time: "1:00–1:12",
    flowPrompt:
      "Wide shot of the same classroom from Scene 1 — now calm and engaged. Students are writing, discussing in pairs, focused. The teacher stands confidently at the front, relaxed. Golden-hour light. Triumphant but quiet moment.",
    voiceover: "Crisis averted. Class engaged. You've got this.",
    onScreen: "Crisis averted. ✓",
    mood: "Resolution, warmth, pride.",
  },
  {
    number: 7,
    name: "The Call to Action",
    time: "1:12–1:24",
    flowPrompt:
      "Clean product shot: a smartphone displaying the PrepMergency home screen with an orange panic button. Subtle pulse animation on the button. White or deep navy background. Confident, minimal, modern. Brand logo visible.",
    voiceover:
      "PrepMergency. Because every teacher deserves a safety net. Free to use. Try it now.",
    onScreen: '"prepmergency.app" + "Free. No sign-up. Start now."',
    mood: "Clean, confident, CTA-focused.",
  },
];

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function copyWithToast(text: string, label: string) {
  navigator.clipboard.writeText(text).then(() => {
    toast.success(`${label} copied to clipboard`, {
      duration: 2000,
      position: "bottom-center",
    });
  }).catch(() => {
    toast.error("Failed to copy — please copy manually", { duration: 2000, position: "bottom-center" });
  });
}

export function Script() {
  const allFlowPrompts = SCENES.map(
    (s) => `Scene ${s.number} — ${s.name} (${s.time})\n${s.flowPrompt}`
  ).join("\n\n");

  const fullVoiceover = SCENES.map(
    (s) => `[Scene ${s.number} — ${s.name}]\n${s.voiceover}`
  ).join("\n\n");

  const goBack = () => {
    const base = window.location.pathname.replace(/\/script\/?$/, "") || "/";
    window.location.href = base;
  };

  return (
    <div className="script-root">
      <Toaster richColors />
      <header className="docs-header">
        <button className="docs-back-btn" onClick={goBack} aria-label="Back to app">
          ← Back to App
        </button>
        <div className="docs-header-logo">
          <span>🎬</span>
          <span className="docs-header-title">PrepMergency</span>
          <span className="docs-header-badge">Google Flow Script</span>
        </div>
        <div style={{ width: "100px" }} />
      </header>

      <div className="script-body">
        {/* Page Header */}
        <div className="script-page-header">
          <div className="script-runtime-badge">
            <span>🎬</span>
            <span>~90 seconds · 7 scenes · ~12 sec each</span>
          </div>
          <h1 className="script-title">Google Flow Video Script</h1>
          <p className="script-subtitle">
            A shot-by-shot storyboard for the PrepMergency promotional video. Each scene card contains the exact Google Flow prompt, voiceover script, on-screen text, and mood direction. Copy any section directly into Google Flow.
          </p>
        </div>

        {/* Scene Cards */}
        <div className="script-scenes">
          {SCENES.map((scene) => (
            <SceneCard key={scene.number} scene={scene} />
          ))}
        </div>

        {/* Footer note */}
        <div className="script-footer-note">
          <strong>How to use with Google Flow:</strong> Copy each "Google Flow Prompt" and paste it into the Scene Description field in Google Flow. Use the voiceover text for the audio track, and the on-screen text for title/subtitle overlays. The mood direction helps set the visual style for each scene.
        </div>
      </div>

      {/* Sticky floating copy bar */}
      <div className="script-sticky-bar">
        <button
          className="script-copy-btn script-copy-btn--primary"
          onClick={() => copyWithToast(allFlowPrompts, "All Flow prompts")}
        >
          <CopyIcon />
          Copy all Flow prompts
        </button>
        <button
          className="script-copy-btn script-copy-btn--secondary"
          onClick={() => copyWithToast(fullVoiceover, "Full voiceover script")}
        >
          <CopyIcon />
          Copy full voiceover
        </button>
      </div>
    </div>
  );
}

function SceneCard({ scene }: { scene: Scene }) {
  return (
    <div className="script-scene-card">
      <div className="script-scene-header">
        <div className="script-scene-number">{scene.number}</div>
        <div className="script-scene-meta">
          <h2 className="script-scene-name">{scene.name}</h2>
          <span className="script-scene-time">{scene.time}</span>
        </div>
        <button
          className="script-scene-copy-btn"
          onClick={() => copyWithToast(scene.flowPrompt, `Scene ${scene.number} prompt`)}
          title="Copy Flow prompt"
        >
          <CopyIcon />
          Copy prompt
        </button>
      </div>

      <div className="script-scene-body">
        <div className="script-field script-field--flow">
          <div className="script-field-label">
            <span className="script-field-icon">🎥</span>
            Google Flow Prompt
          </div>
          <p className="script-field-value">{scene.flowPrompt}</p>
        </div>

        <div className="script-field script-field--vo">
          <div className="script-field-label">
            <span className="script-field-icon">🎙️</span>
            Voiceover
          </div>
          <p className="script-field-value script-field-value--quote">{scene.voiceover}</p>
        </div>

        <div className="script-fields-row">
          <div className="script-field script-field--onscreen">
            <div className="script-field-label">
              <span className="script-field-icon">📺</span>
              On-screen text
            </div>
            <p className="script-field-value">{scene.onScreen}</p>
          </div>
          <div className="script-field script-field--mood">
            <div className="script-field-label">
              <span className="script-field-icon">🎭</span>
              Mood / direction
            </div>
            <p className="script-field-value">{scene.mood}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
