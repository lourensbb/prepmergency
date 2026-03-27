import { useState, useEffect, useRef } from "react";

const SECTIONS = [
  { id: "what-is", label: "What is PrepMergency?" },
  { id: "getting-started", label: "Getting Started" },
  { id: "features", label: "All Features" },
  { id: "content-library", label: "Content Library" },
  { id: "pricing", label: "Free vs Pro" },
  { id: "faqs", label: "FAQs" },
  { id: "community", label: "Community & Support" },
];

const FEATURES = [
  { title: "Chaos Mode", desc: "One tap — instant lesson. No AI, no loading, no internet required. Picks from 30 built-in activities stored directly on your device." },
  { title: "AI Lesson Generator", desc: "Pick your time, class size, and energy level. AI builds a complete lesson plan in about 10 seconds, custom-made for your situation." },
  { title: "Lesson Cards", desc: "Every lesson shows up as a full-screen card with a title, materials list, a word-for-word opening script, teacher steps, timing breakdown, and extension task." },
  { title: "Give Me Another", desc: "Already used the lesson? One tap gives you a brand new one — instant from the library or a fresh AI-generated one with the same filters." },
  { title: "Browse & Filter", desc: "Filter lessons by time available (10 / 20 / 30 / 45 min), class size (small / medium / large), and class energy (calm / normal / high)." },
  { title: "Saved Lessons", desc: "Save any lesson to your device with one tap. Saved lessons are stored offline — no account needed, accessible any time." },
  { title: "Missions Module", desc: "36 pre-written classroom missions: 26 standard and 10 Dual-Tech (for classes where only some students have a device). Browse, random, or pick by number." },
  { title: "Voice Emergency", desc: "Speak into your phone and describe the situation. AI listens and returns 3 matched missions. Works on Chrome and Edge; falls back to text input on Safari." },
  { title: "MCQ Quiz Engine", desc: "86 general knowledge questions across 10 subjects. Quick Quiz (10 questions) or Challenge (15 questions). Tracks XP, streaks, and personal bests." },
  { title: "Community Tab", desc: "See the 3 most popular lessons from the past week, voted for by other teachers. Browse, upvote, and find tried-and-tested activities." },
  { title: "Ratings & Reviews", desc: "Rate any lesson 1–5 stars and leave a short review after you use it. Community ratings appear on lesson cards so you know what works." },
  { title: "Lesson History", desc: "Every lesson you use is logged with date, rating, and review. Find your most-used activities in the History tab." },
  { title: "Export to Google Sheets", desc: "Export any lesson plan directly to a Google Sheet for record-keeping, sharing with colleagues, or department reports." },
  { title: "Share a Lesson", desc: "Send any lesson to a colleague via WhatsApp, email, or any share sheet on your phone — one tap." },
  { title: "Teaching Tip of the Day", desc: "A fresh, AI-generated classroom management tip appears on your home screen every day, powered by Anthropic Claude." },
  { title: "No-Password Login", desc: "Sign up with just your name and email. We send a one-time code — no password to forget. Session lasts 30 days." },
  { title: "Install as App (PWA)", desc: "Add PrepMergency to your phone's home screen and use it like a native app. Saved lessons and Chaos Mode work fully offline." },
  { title: "Light / Dark Mode", desc: "Tap the sun/moon button in the top corner to switch between dark navy and warm paper themes. Your preference is remembered." },
  { title: "Secret Weapon Badge", desc: "Lessons rated 5 stars by multiple teachers earn the Secret Weapon badge — your shortlist of the absolute best activities." },
  { title: "Explainer Video", desc: "A short animated video at /video walks new users through the app in under 60 seconds." },
  { title: "Email Updates", desc: "Sign up for PrepMergency news, tips, and new feature announcements. Manage your subscription anytime." },
  { title: "Referral System", desc: "Share your referral link with colleagues. When they sign up, both of you earn bonus free lessons." },
  { title: "Usage Counter", desc: "The home screen shows a live count of teachers using PrepMergency, total lessons generated, and waitlist members." },
  { title: "Onboarding Flow", desc: "First-time users see 5 animated onboarding screens explaining key features. Skip anytime or replay from the ? button." },
  { title: "Pro Upgrade", desc: "Upgrade to PrepMergency Pro from R599/year or grab Lifetime Access for R999 (one-time). Unlimited AI lesson generation. Payment via PayFast." },
  { title: "Safe & Private", desc: "No learner data collected. Teacher emails used only for login and updates. No tracking, no ads, no third-party sharing." },
];

const OFFLINE_ACTIVITIES = [
  "The Silent Debate", "Two Truths & a Twist", "The Newspaper Front Page",
  "The Last Text Message", "The Desert Island", "The 5 Whys", "The Ranking Wars",
  "Architecture Challenge", "Chain Reaction Apocalypse", "Superhero Academy Pitch Battle",
  "Mystery Crime Scene: Paper Detective", "Future City Council Debate", "Emoji Story Telephone",
  "Invention Factory Shark Tank", "Time Capsule Time Warp", "Human Knot Negotiation",
  "Alien Ambassador First Contact", "Dream Job Speed Interview", "Calm Story Chain",
  "Peaceful Invention Sketch", "Empathy Letter Pass", "Vocabulary Vision Map",
  "Short Poem Builder", "Reflective Day Planner", "Gentle Character Creator",
  "Word Wonder Journal", "Quiet Future Scene", "Simple Gratitude Chain",
  "Mindful Object Story", "Calm Dream Team Plan",
];

const STANDARD_MISSIONS = [
  "The Silent Architect", "The 5-Word Story Swap", "The Reverse Dictionary",
  "The Micro-Journalist", "The Brand Master", "The Emoji Translator",
  "The Desk Archaeologist", "The Sentence Surgeon", "The Shadow Sketcher",
  "The Alphabet List (Quiet Edition)", "The Advice Column", "The Geometric Animal",
  "The Dream Schedule", "The 6-Word Memoir", "The Invention of Necessity",
  "The Silent Interviewer", "The Dictionary of One", "The Reverse Engineering",
  "The Empathy Map", "The 100-Year Map", "The Logical Chain", "The Brand New Color",
  "The Moral Compass", "The Blueprint of Calm", "The Word Architect", "The Time Capsule List",
];

const DUAL_TECH_MISSIONS = [
  "The Keyhole View", "The Live-Action Mime", "The Mental Math Relay",
  "The Blindspot Guesser", "The Whisper Syndicate", "The Forensic Botanist",
  "The Paper Trail", "The 6-Panel Comic", "The Blindfold Symphony", "The Human Protractor",
];

const QUIZ_CATEGORIES = [
  { name: "Debate" },
  { name: "Drawing" },
  { name: "English" },
  { name: "Geography" },
  { name: "History" },
  { name: "Life Skills" },
  { name: "Logic" },
  { name: "Science" },
  { name: "Storytelling" },
  { name: "Group Game" },
];

const FAQS = [
  {
    q: "Do I need internet to use PrepMergency?",
    a: "Not always. Chaos Mode and the Missions module work completely offline — they use activities stored directly on your device. The AI Lesson Generator does need a brief internet connection (about 10 seconds) to build your custom lesson.",
  },
  {
    q: "Do I need to create an account?",
    a: "No. You can use Chaos Mode, browse the Missions, and try the Quiz without any account. You get 5 free AI-generated lessons anonymously. Create a free account to unlock 10 bonus lessons and save your lesson history.",
  },
  {
    q: "How much does Pro cost?",
    a: "PrepMergency Pro is available as an Annual plan (R599/year, ~$33 USD) or a one-time Lifetime Access (R999, ~$55 USD — limited to 159 slots). Both plans give you unlimited AI lesson generation with no quota messages, billed in South African Rand via PayFast.",
  },
  {
    q: "What if the class finishes the activity early?",
    a: "Every lesson card includes an Extension section — a follow-on activity that keeps learners engaged if they finish ahead of time. You can also tap 'Give Me Another' for an instant second lesson.",
  },
  {
    q: "Can I use PrepMergency with any subject or grade?",
    a: "Yes. PrepMergency activities are deliberately subject-neutral and work across all grades. They are designed around thinking, creativity, and discussion — not curriculum content. This makes them perfect for cover teachers and cross-subject emergencies.",
  },
  {
    q: "What is Chaos Mode?",
    a: "Chaos Mode is the big red button on the home screen. Tap it once and you instantly get a complete classroom activity — no filters, no AI call, no loading. It picks from 30 pre-built lessons stored on your device. Perfect for the absolute emergency.",
  },
  {
    q: "What is a Dual-Tech mission?",
    a: "Dual-Tech missions are designed for classrooms where only some students have a device (a phone or tablet). Half the class uses the device, the other half doesn't — and the activity requires both to work together.",
  },
  {
    q: "How does Voice Emergency work?",
    a: "Tap the microphone button on the home screen and describe your situation out loud — for example, 'I have 25 restless Grade 9s after lunch and 20 minutes to fill'. The app listens, sends your description to the AI, and returns 3 matched missions in seconds. Works on Chrome and Edge; use the text box on Safari.",
  },
  {
    q: "Is my data private?",
    a: "Yes. PrepMergency does not collect any learner data. For teachers, we store only what you give us: your name, email address, and lesson history. We do not show ads, track browsing, or share data with third parties.",
  },
  {
    q: "Can I install PrepMergency on my phone?",
    a: "Yes. PrepMergency is a Progressive Web App (PWA). In Chrome or Safari, open the app, tap your browser's menu, and choose 'Add to Home Screen'. The app will appear on your home screen and behave like a native app — including offline access for saved lessons and Chaos Mode.",
  },
];

const STEPS = [
  { n: "1", title: "Open the app", desc: "Visit the PrepMergency URL in your browser. Skip or complete the 5-screen onboarding intro." },
  { n: "2", title: "Try Chaos Mode", desc: "Tap the big red 'I need a lesson NOW' button. An instant lesson card appears — no loading, no account needed." },
  { n: "3", title: "Pick your filters", desc: "In the Browse tab, choose how much time you have, your class size, and the energy in the room." },
  { n: "4", title: "Generate with AI", desc: "Tap 'Generate Emergency Lesson'. In about 10 seconds, a custom lesson card is ready to teach." },
  { n: "5", title: "Create a free account", desc: "After 5 free lessons, sign up with your email. No password needed — we send a one-time code. You get 10 bonus credits when you register." },
  { n: "6", title: "Explore more", desc: "Try the Missions tab, the Quiz engine, Voice Emergency, and the Community feed. Save your favourite lessons for offline use." },
];

function TOCSidebar({ activeSection }: { activeSection: string }) {
  return (
    <nav className="docs-toc" aria-label="Table of contents">
      <p className="docs-toc-heading">On this page</p>
      {SECTIONS.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          className={`docs-toc-link${activeSection === s.id ? " docs-toc-link--active" : ""}`}
          onClick={(e) => {
            e.preventDefault();
            document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          {s.label}
        </a>
      ))}
    </nav>
  );
}

function JumpMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="docs-jump-wrap">
      <button className="docs-jump-btn" onClick={() => setOpen((v) => !v)}>
        Jump to section {open ? "▲" : "▼"}
      </button>
      {open && (
        <div className="docs-jump-menu">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="docs-jump-item"
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              {s.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`docs-faq-item${open ? " docs-faq-item--open" : ""}`}>
      <button
        className="docs-faq-question"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>{q}</span>
        <span className="docs-faq-chevron">{open ? "▲" : "▼"}</span>
      </button>
      {open && <p className="docs-faq-answer">{a}</p>}
    </div>
  );
}

export function Docs() {
  const [activeSection, setActiveSection] = useState("what-is");
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const goBack = () => {
    const base = window.location.pathname.replace(/\/docs\/?$/, "") || "/";
    window.location.href = base;
  };

  return (
    <div className="docs-root">
      {/* Sticky header */}
      <header className="docs-header">
        <button className="docs-back-btn" onClick={goBack} aria-label="Back to app">
          ← Back to App
        </button>
        <div className="docs-header-logo">
          <span className="docs-header-title">PrepMergency</span>
          <span className="docs-header-badge">User Guide</span>
        </div>
        <div style={{ width: "100px" }} />
      </header>

      <div className="docs-body">
        {/* Sidebar — desktop */}
        <aside className="docs-sidebar">
          <TOCSidebar activeSection={activeSection} />
        </aside>

        {/* Main content */}
        <main className="docs-main" ref={mainRef}>
          {/* Mobile jump menu */}
          <div className="docs-mobile-only">
            <JumpMenu />
          </div>

          {/* ── WHAT IS PREPMERGENCY ── */}
          <section id="what-is" className="docs-section">
            <h1 className="docs-h1">What is PrepMergency?</h1>
            <p className="docs-lead">
              PrepMergency is an emergency lesson generator for teachers. In under 60 seconds — sometimes with one tap — you get a complete, ready-to-teach classroom activity. No printing. No projector. No preparation. Just your phone and a class of learners.
            </p>
            <div className="docs-callout docs-callout--primary">
              <strong>The problem it solves:</strong> A supply teacher arrives with nothing prepared. A lesson plan collapses at 8:45am. Class finishes 20 minutes early. PrepMergency is the emergency button for exactly those moments.
            </div>
            <div className="docs-info-grid">
              <div className="docs-info-card">
                <div className="docs-info-icon">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="8" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none"/><rect x="7" y="13" width="6" height="5" rx="1" fill="currentColor" opacity="0.4"/><path d="M0 9 L10 3 L20 9" stroke="currentColor" strokeWidth="1.5" fill="none"/></svg>
                </div>
                <strong>Who it's for</strong>
                <p>Teachers at any level — primary, secondary, FET. Especially useful for supply/cover teachers and under-resourced schools.</p>
              </div>
              <div className="docs-info-card">
                <div className="docs-info-icon">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 15 L4 11 L13 2 L18 7 L9 16 Z" stroke="currentColor" strokeWidth="1.5" fill="none"/><path d="M4 11 L9 16" stroke="currentColor" strokeWidth="1.5"/></svg>
                </div>
                <strong>What you need</strong>
                <p>Paper and pens — nothing else. Every activity is designed to run without technology in the classroom.</p>
              </div>
              <div className="docs-info-card">
                <div className="docs-info-icon">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" fill="none"/><path d="M10 7 L10 11 L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><rect x="7" y="2" width="6" height="2" rx="1" fill="currentColor" opacity="0.5"/></svg>
                </div>
                <strong>How fast</strong>
                <p>Chaos Mode: instant (1 tap). AI generation: ~10 seconds. Voice Emergency: 5 seconds after you speak.</p>
              </div>
            </div>
          </section>

          {/* ── GETTING STARTED ── */}
          <section id="getting-started" className="docs-section">
            <h2 className="docs-h2">Getting Started</h2>
            <p className="docs-body-text">New to PrepMergency? Here is the journey from first open to first lesson — step by step.</p>
            <div className="docs-steps">
              {STEPS.map((step) => (
                <div key={step.n} className="docs-step">
                  <div className="docs-step-num">{step.n}</div>
                  <div className="docs-step-content">
                    <div className="docs-step-title">
                      {step.title}
                    </div>
                    <p className="docs-step-desc">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="docs-callout docs-callout--tip">
              <strong>Tip:</strong> You can install PrepMergency on your phone's home screen — tap your browser menu and choose "Add to Home Screen". It works offline for saved lessons and Chaos Mode.
            </div>
          </section>

          {/* ── FEATURES ── */}
          <section id="features" className="docs-section">
            <h2 className="docs-h2">All Features</h2>
            <p className="docs-body-text">PrepMergency has {FEATURES.length} features across lesson generation, missions, quizzes, community, and account management.</p>
            <div className="docs-feature-grid">
              {FEATURES.map((f, i) => (
                <div key={f.title} className="docs-feature-card">
                  <div className="docs-feature-icon" style={{ fontSize: "12px", fontWeight: 800, color: "hsl(var(--primary))" }}>{i + 1}</div>
                  <div className="docs-feature-title">{f.title}</div>
                  <p className="docs-feature-desc">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── CONTENT LIBRARY ── */}
          <section id="content-library" className="docs-section">
            <h2 className="docs-h2">Content Library</h2>
            <p className="docs-body-text">All content in PrepMergency — activities, missions, and quiz questions — has been carefully designed to work without subject-specific knowledge, printing, or technology in the classroom.</p>

            <h3 className="docs-h3">30 Offline Activities (Chaos Mode)</h3>
            <p className="docs-body-text">These are stored directly in the app and work with no internet connection:</p>
            <div className="docs-pill-grid">
              {OFFLINE_ACTIVITIES.map((a) => (
                <span key={a} className="docs-pill">{a}</span>
              ))}
            </div>

            <h3 className="docs-h3">26 Standard Missions</h3>
            <p className="docs-body-text">Individual, creative, low-noise missions — ideal for independent or pair work:</p>
            <div className="docs-pill-grid">
              {STANDARD_MISSIONS.map((m) => (
                <span key={m} className="docs-pill">{m}</span>
              ))}
            </div>

            <h3 className="docs-h3">10 Dual-Tech Missions</h3>
            <p className="docs-body-text">Designed for classes where only some students have a device — both groups work together:</p>
            <div className="docs-pill-grid docs-pill-grid--accent">
              {DUAL_TECH_MISSIONS.map((m) => (
                <span key={m} className="docs-pill docs-pill--accent">{m}</span>
              ))}
            </div>

            <h3 className="docs-h3">86 Quiz Questions across 10 Categories</h3>
            <p className="docs-body-text">Use the MCQ Quiz as a bell-ringer, warm-up, or filler activity. Two modes: Quick (10 questions) and Challenge (15 questions).</p>
            <div className="docs-category-grid">
              {QUIZ_CATEGORIES.map((c) => (
                <div key={c.name} className="docs-category-card">
                  <span className="docs-category-icon"></span>
                  <span className="docs-category-name">{c.name}</span>
                </div>
              ))}
            </div>

            <div className="docs-callout docs-callout--tip">
              <strong>Design principles:</strong> Every activity in PrepMergency requires only paper and pens. No subject-specific content, no silent reading, no printing, no technology in the classroom, and no activities that pit learners against each other individually.
            </div>
          </section>

          {/* ── PRICING ── */}
          <section id="pricing" className="docs-section">
            <h2 className="docs-h2">Free vs Pro</h2>
            <p className="docs-body-text">PrepMergency is free to try — no credit card, no commitment. Upgrade when you're ready for unlimited access.</p>
            <div className="docs-pricing-grid">
              <div className="docs-pricing-card">
                <div className="docs-pricing-tier">Free</div>
                <div className="docs-pricing-price">R0</div>
                <div className="docs-pricing-period">forever</div>
                <ul className="docs-pricing-list">
                  <li>5 anonymous AI lessons</li>
                  <li>15 AI lessons after free signup</li>
                  <li>Unlimited Chaos Mode</li>
                  <li>Unlimited Missions (36 total)</li>
                  <li>Full MCQ Quiz engine</li>
                  <li>Save lessons to device</li>
                  <li>Community feed & voting</li>
                  <li>Export to Google Sheets</li>
                  <li style={{ opacity: 0.5 }}>Unlimited AI generation (Pro only)</li>
                </ul>
              </div>
              <div className="docs-pricing-card docs-pricing-card--pro">
                <div className="docs-pricing-tier">Pro Annual</div>
                <div className="docs-pricing-price">R599</div>
                <div className="docs-pricing-period">per year (~$33 USD)</div>
                <ul className="docs-pricing-list">
                  <li>Everything in Free</li>
                  <li><strong>Unlimited AI lesson generation</strong></li>
                  <li>No quota messages, ever</li>
                  <li>Pro badge on your profile</li>
                  <li>Priority support</li>
                  <li>Early access to new features</li>
                </ul>
                <div className="docs-pricing-note">Billed annually in ZAR via PayFast</div>
              </div>
              <div className="docs-pricing-card docs-pricing-card--pro" style={{ borderColor: "hsl(var(--primary))", position: "relative" }}>
                <div style={{ position: "absolute", top: "-10px", left: "50%", transform: "translateX(-50%)", background: "hsl(var(--primary))", color: "#fff", borderRadius: "20px", padding: "2px 12px", fontSize: "13px", fontWeight: 800, letterSpacing: "0.06em", whiteSpace: "nowrap" }}>BEST VALUE</div>
                <div className="docs-pricing-tier">Lifetime Access</div>
                <div className="docs-pricing-price">R999</div>
                <div className="docs-pricing-period">one-time · ~$55 USD · forever</div>
                <ul className="docs-pricing-list">
                  <li>Everything in Pro Annual</li>
                  <li><strong>Permanent access — never renews</strong></li>
                  <li>All future features included</li>
                  <li>Limited to 159 slots total</li>
                </ul>
                <div className="docs-pricing-note">One-time payment via PayFast · Lifetime access guaranteed</div>
              </div>
            </div>
            <div className="docs-callout docs-callout--tip">
              <strong>School or department pricing?</strong> We offer site licences for schools that want to cover all their teachers under one invoice. Contact us at the link below.
            </div>
          </section>

          {/* ── FAQs ── */}
          <section id="faqs" className="docs-section">
            <h2 className="docs-h2">Frequently Asked Questions</h2>
            <div className="docs-faq-list">
              {FAQS.map((item) => (
                <FAQItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          </section>

          {/* ── COMMUNITY & SUPPORT ── */}
          <section id="community" className="docs-section">
            <h2 className="docs-h2">Community & Support</h2>
            <p className="docs-body-text">PrepMergency is built by and for teachers. Join the community to share feedback, vote on new features, and connect with other teachers who've had that "oh no" moment.</p>
            <div className="docs-info-grid">
              <div className="docs-info-card">
                <div className="docs-info-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
                <strong>Skool Community</strong>
                <p>Join the PrepMergency Skool group to share lessons, ask questions, and vote on what gets built next. Free to join.</p>
                <a href="https://www.skool.com/prepmergency-1067" target="_blank" rel="noopener noreferrer" className="docs-link-btn">Join on Skool →</a>
              </div>
              <div className="docs-info-card">
                <div className="docs-info-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></div>
                <strong>Email Us</strong>
                <p>Have a question or suggestion? Reach out directly — we read every message.</p>
                <a href="mailto:hello@prepmergency.com" className="docs-link-btn">hello@prepmergency.com →</a>
              </div>
              <div className="docs-info-card">
                <div className="docs-info-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div>
                <strong>Report an Issue</strong>
                <p>Something not working? Tap the Community tab inside the app and leave a comment, or email us directly.</p>
                <a href="mailto:support@prepmergency.com" className="docs-link-btn">support@prepmergency.com →</a>
              </div>
            </div>
            <div className="docs-callout docs-callout--primary" style={{ marginTop: "24px", textAlign: "center" }}>
              <strong>Ready to dive in?</strong>
              <br />
              <button
                className="docs-cta-btn"
                onClick={goBack}
              >
                Open PrepMergency
              </button>
            </div>
          </section>

          <footer className="docs-footer">
            <p style={{ fontSize: "13px", fontStyle: "italic", color: "hsl(var(--muted-foreground))", marginBottom: "10px", lineHeight: 1.5 }}>
              All activities are designed for supervised classroom use only. Teachers remain fully responsible for learner welfare. No learner data is ever collected or stored.
            </p>
            <p>© 2026 PrepMergency · No learner data collected · Built for teachers who care</p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <a
                href={window.location.pathname.replace(/\/docs\/?$/, "") + "/script"}
                className="docs-footer-link"
                style={{ textDecoration: "none" }}
              >
                Google Flow Script
              </a>
              <button className="docs-footer-link" onClick={goBack}>← Back to App</button>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default Docs;
