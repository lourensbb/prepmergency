# PrepMergency 🚨

> **The emergency button every teacher needs.** In under 60 seconds you have a complete, ready-to-teach classroom activity — no printing, no projector, no preparation. Just your phone and a class of learners waiting.

PrepMergency is a mobile-first Progressive Web App (PWA) built for teachers who face that moment: the supply teacher arrives with nothing prepared, the plan collapses at 8:45am, or the class finishes 20 minutes early. It's the emergency button for exactly those situations.

**Live at → [prepmergency.com](https://prepmergency.com)**

---

## Table of Contents

1. [Who It's For](#who-its-for)
2. [Caius Dent](#caius-dent)
3. [Feature Overview](#feature-overview)
4. [New-User Walkthrough](#new-user-walkthrough)
5. [Content Inventory](#content-inventory)
6. [Pricing](#pricing)
7. [Tech Stack](#tech-stack)
8. [Architecture](#architecture)
9. [Developer Setup](#developer-setup)
10. [Environment Secrets](#environment-secrets)
11. [Seed Scripts](#seed-scripts)
12. [Contributing](#contributing)
13. [Licence](#licence)

---

## Who It's For

- **Supply / cover teachers** who arrive with no lesson plan
- **Permanent teachers** whose plan falls apart mid-lesson
- **Under-resourced schools** where tech, printing, or projectors are unreliable
- **Any teacher** who needs 5–45 minutes filled — productively — right now

No learner data is ever collected. Teachers sign in with their name and email only.

---

## Caius Dent

Caius Dent is PrepMergency's AI-powered mascot and teaching assistant. He appears throughout the app — reacting to what you do (thinking when generating a lesson, happy when it arrives, pointing when you're all set) — and has his own full tab: **Talk to Caius**.

In the Caius tab you can have a conversation with him: ask for classroom management advice, request activity ideas, or just vent about the day. He remembers the context of your conversation and responds like a warm, experienced colleague — not a chatbot.

---

## Feature Overview

### Lesson Generation

| Feature | Description |
|---------|-------------|
| **Lesson NOW (Chaos Mode)** | One tap → instant lesson from the 30-item offline library. Zero loading, zero API call. Works fully offline. |
| **AI Lesson Generator** | Describe your class, pick filters, get a fully structured lesson in ~10 seconds. Powered by Claude Haiku. |
| **Voice-to-Lesson** | Speak your situation aloud ("Grade 9, 20 minutes, they finished the test early"). The app transcribes your voice and matches the best missions in ~5 seconds. |
| **Lesson Cards** | Full-screen activity cards: opening script, authority tip, numbered steps, extension task, time guide, and category badge. Reveal steps one at a time in guided mode. |
| **Regenerate** | Instant new lesson — random from library (Chaos Mode) or fresh AI call (Browse). |
| **Filters** | Time available (10 / 20 / 30 / 45 min), class size (small / medium / large), class energy (calm / normal / high). |
| **Differentiation** | Each AI lesson ships with three variants — Support, Standard, and Extension — accessible from the lesson card. |

### Library & Search

| Feature | Description |
|---------|-------------|
| **Lesson Library** | Browse all offline and community lessons with search, category filter, and star ratings. |
| **Saved Lessons** | Save any lesson locally to your device. Instant access, no login required, works offline. |
| **Full-text Search** | Debounced live search across the lesson library. |
| **Star Ratings** | Rate any lesson 1–5 stars. Average rating and log count shown on library cards. |

### Missions

| Feature | Description |
|---------|-------------|
| **26 Standard Missions** | 26 individual 10–20 minute paper-and-pen missions. No tech needed. |
| **10 Dual-Tech Missions** | Work with or without devices — each has a built-in paper fallback. |

### MCQ Practice Quiz

| Feature | Description |
|---------|-------------|
| **Quiz Engine** | Multiple-choice questions across subject categories. Adaptive difficulty (easy / medium / hard). |
| **Category Performance** | After each session your correct/total per category is saved. Weak areas highlighted in results. |
| **XP System** | Earn XP for correct answers, shown on results to motivate replaying. |

### Community

| Feature | Description |
|---------|-------------|
| **Community Feed** | Browse lessons shared by other teachers. Upvote your favourites. |
| **Submit a Lesson** | Share a lesson you generated or wrote with the entire PrepMergency community. |
| **Trending** | See which lessons are most upvoted this week. |

### Talk to Caius

| Feature | Description |
|---------|-------------|
| **AI Chat** | Full conversational AI tab. Ask Caius anything: classroom management, activity ideas, lesson structure, behaviour advice. |
| **Context Memory** | Caius maintains context within a session — you can refer back to earlier messages. |
| **Warm Tone** | Responds like a supportive, experienced colleague — not a generic chatbot. |

### Account & Auth

| Feature | Description |
|---------|-------------|
| **OTP Login** | Sign up / sign in with name + email only. We email a 6-digit one-time code — no password to forget. Sessions last 30 days. |
| **Quota System** | Anonymous: 5 free AI lessons. Registered: 15 total (5 + 10 signup bonus). Pro: unlimited. |
| **Upgrade (PayFast)** | Three paid tiers processed via PayFast, billed in ZAR. |
| **Onboarding** | 5-screen guided intro on first launch, with a prominent "Skip →" option. |

### Sharing & Export

| Feature | Description |
|---------|-------------|
| **Share a Lesson** | One-tap share via WhatsApp, email, or any native share sheet. |
| **Export to Google Sheets** | Export your lesson library to a connected Google Sheet with one tap. |

### App & UX

| Feature | Description |
|---------|-------------|
| **PWA / Installable** | Add to home screen on iOS or Android. Works offline for saved lessons and Chaos Mode. |
| **Light / Dark Mode** | Toggle between light and dark themes. Preference saved locally. |
| **Caius Mood System** | Caius reacts to app events — thinking during generation, happy when a lesson arrives, pointing when you're done. |

---

## New-User Walkthrough

*You only need your phone.*

### Step 1 — Open the app

Go to [prepmergency.com](https://prepmergency.com) in your phone's browser. Tap **"Add to Home Screen"** to install it like a native app — no App Store needed.

### Step 2 — Skip or complete the onboarding

A 5-screen intro explains the main features. Swipe through or tap **"Skip →"** in the top right to go straight to the home screen.

### Step 3 — Tap Lesson NOW

Tap the big **"🚨 LESSON NOW"** button. Instantly — no loading — you have a ready-to-teach activity. Read the card to your class. Done.

### Step 4 — Generate with AI

Tap the **Browse** tab. Choose how long you have, your class size, and their energy level. Tap **"Generate Lesson"**. In about 10 seconds you have a custom lesson built by AI.

### Step 5 — Create a free account

After 5 free AI generations you'll be prompted to sign up. Enter your name and email — we send a 6-digit code to your inbox. No password. Signing up gives you **10 bonus credits** (15 total). Sessions last 30 days.

### Step 6 — Explore the five tabs

| Tab | What it does |
|-----|-------------|
| **Home** | Lesson NOW, Voice-to-Lesson, quick links to all features |
| **Browse** | AI lesson generator with filters |
| **Library** | Offline activities, missions, community lessons, saved lessons |
| **Community** | Browse, upvote, and submit lessons from other teachers |
| **Caius** | Talk to your AI teaching assistant |

### Step 7 — Upgrade to Pro (optional)

When you've used your free credits, upgrade to Pro. Tap **"Get Promoted"** and choose the plan that suits you. Payment is processed securely via PayFast.

---

## Content Inventory

### 30 Offline Activities (Chaos Mode & Library)

All activities require nothing more than paper and pens.

| # | Title | Category |
|---|-------|----------|
| 1 | The Silent Debate | Debate |
| 2 | Two Truths & a Twist | Debate |
| 3 | The Newspaper Front Page | Storytelling |
| 4 | The Last Text Message | Storytelling |
| 5 | The Desert Island | Logic |
| 6 | The 5 Whys | Logic |
| 7 | The Ranking Wars | Group Game |
| 8 | Architecture Challenge | Drawing |
| 9 | Chain Reaction Apocalypse | Storytelling |
| 10 | Superhero Academy Pitch Battle | Life Skills |
| 11 | Mystery Crime Scene: Paper Detective | Logic |
| 12 | Future City Council Debate | Debate |
| 13 | Emoji Story Telephone | Storytelling |
| 14 | Invention Factory Shark Tank | Life Skills |
| 15 | Time Capsule Time Warp | Storytelling |
| 16 | Human Knot Negotiation | Group Game |
| 17 | Alien Ambassador First Contact | Debate |
| 18 | Dream Job Speed Interview | Life Skills |
| 19 | Calm Story Chain | Storytelling |
| 20 | Peaceful Invention Sketch | Drawing |
| 21 | Empathy Letter Pass | Life Skills |
| 22 | Vocabulary Vision Map | Drawing |
| 23 | Short Poem Builder | Storytelling |
| 24 | Reflective Day Planner | Life Skills |
| 25 | Gentle Character Creator | Drawing |
| 26 | Word Wonder Journal | Life Skills |
| 27 | Quiet Future Scene | Drawing |
| 28 | Simple Gratitude Chain | Life Skills |
| 29 | Mindful Object Story | Storytelling |
| 30 | Calm Dream Team Plan | Life Skills |

**Activity categories:** Debate · Storytelling · Logic · Life Skills · Drawing · Group Game

### 36 Missions

**26 Standard Missions** (paper-and-pen, individual or pair work):

The Silent Architect · The 5-Word Story Swap · The Reverse Dictionary · The Micro-Journalist · The Brand Master · The Emoji Translator · The Desk Archaeologist · The Sentence Surgeon · The Shadow Sketcher · The Alphabet List (Quiet Edition) · The Advice Column · The Geometric Animal · The Dream Schedule · The 6-Word Memoir · The Invention of Necessity · The Silent Interviewer · The Dictionary of One · The Reverse Engineering · The Empathy Map · The 100-Year Map · The Logical Chain · The Brand New Color · The Moral Compass · The Blueprint of Calm · The Word Architect · The Time Capsule List

**10 Dual-Tech Missions** (work with or without devices — each has a built-in paper fallback):

The Keyhole View · The Live-Action Mime · The Mental Math Relay · The Blindspot Guesser · The Whisper Syndicate · The Forensic Botanist · The Paper Trail · The 6-Panel Comic · The Blindfold Symphony · The Human Protractor

### Lesson Filter Options

| Filter | Options |
|--------|---------|
| Time available | 10 min · 20 min · 30 min · 45 min |
| Class size | Small (< 15) · Medium (15–30) · Large (30+) |
| Class energy | Calm · Normal · High |

### Star Rating Labels

1 ⭐ Waste of time · 2 ⭐ Not completely useless · 3 ⭐ This one worked · 4 ⭐ Surprisingly successful · 5 ⭐ Secret Weapon

---

## Pricing

| Plan | Price | AI Lessons | Highlights |
|------|-------|-----------|------------|
| **Anonymous** | Free | 5 | Chaos Mode, Missions, MCQ Quiz, Library |
| **Free (registered)** | Free | 15 (5 + 10 bonus) | + Saved lessons, community submission |
| **Monthly Pro** | **R79 / month** | Unlimited | Everything + Voice-to-Lesson, Talk to Caius, unlimited AI |
| **Annual Pro** | **R599 / year** | Unlimited | Same as monthly, billed annually (~R50/month) |
| **Lifetime** | **R999 once-off** | Unlimited | Everything, forever |

Payment is processed via **PayFast** (South African payment gateway). Billed in ZAR; PayFast handles multi-currency for international cards.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, TanStack Query v5 |
| Styling | CSS custom properties (HSL colour tokens) — no CSS framework |
| PWA | Vite PWA plugin — service worker, manifest, offline caching |
| Backend | Express 5, TypeScript, Node.js 24 |
| Database | PostgreSQL, Drizzle ORM, Zod validation |
| AI — Lessons & Chat | Anthropic Claude Haiku (`claude-haiku-4-5`) via Replit AI Integrations |
| AI — Voice matching | Grok (`x-ai/grok-3-mini`) via OpenRouter |
| Auth | OTP email via Resend, JWT signing via `jose`, 30-day sessions |
| Payments | PayFast (R79/month · R599/year · R999 lifetime) |
| Email marketing | Kit.com (subscriber sync on signup, free/pro tag segmentation) |
| Monorepo | pnpm workspaces (Node 24, TypeScript 5.9) |
| API codegen | Orval (OpenAPI spec → TanStack Query hooks + Zod schemas) |
| Build | esbuild (API server), Vite (frontend) |

---

## Architecture

```
prepmergency/
├── artifacts/
│   ├── api-server/          # Express 5 API (PORT env var)
│   └── prepmergency/        # React + Vite PWA (preview path: /)
├── lib/
│   ├── api-spec/            # OpenAPI spec + Orval codegen config
│   ├── api-client-react/    # Generated TanStack Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   ├── db/                  # Drizzle ORM schema + DB connection
│   └── integrations-anthropic-ai/
├── scripts/                 # Seed and utility scripts
├── pnpm-workspace.yaml
└── tsconfig.json
```

### Request flow

```
Browser (PWA)
    │
    ▼
Vite dev server / Replit proxy
    │  (all /api/* requests forwarded)
    ▼
Express API Server
    ├── Rate limiter (200 req/15 min global; 5/15 min auth; 20/hr anon lessons)
    ├── Helmet (security headers + custom CSP)
    ├── JWT auth middleware (Authorization: Bearer <token>)
    ├── Routes: /api/lesson · /api/library · /api/mcq · /api/community
    │          /api/auth · /api/payfast · /api/export · /api/reviews ...
    └── Drizzle ORM → PostgreSQL
```

### Auth flow

1. User enters name + email → `POST /api/auth/request-otp`
2. Server emails a 6-digit code via Resend (expires in 10 minutes, single-use)
3. User enters code → `POST /api/auth/verify-otp`
4. Server returns a signed 30-day JWT
5. Client stores JWT in `localStorage` under key `prepmergency_session`
6. All subsequent API calls include `Authorization: Bearer <token>`

### Quota logic

| User type | Limit | Mechanism |
|-----------|-------|-----------|
| Anonymous | 5 | `anon_id` cookie + DB counter |
| Free registered | 15 (5 + 10 bonus) | `users.freeUsageCount` DB column |
| Pro | Unlimited | `users.isPro = true` bypasses check |

When quota is hit, the API returns `403 { error: "quota_exceeded" }`. The client shows the Benefits or Upgrade page depending on login state.

---

## Developer Setup

### Prerequisites

- Node.js 24+
- pnpm 9+
- PostgreSQL (auto-provisioned on Replit; supply `DATABASE_URL` for local dev)

### Install

```bash
git clone https://github.com/your-org/prepmergency.git
cd prepmergency
pnpm install
```

### Run

```bash
# Terminal 1 — API server
pnpm --filter @workspace/api-server run dev

# Terminal 2 — Frontend
pnpm --filter @workspace/prepmergency run dev
```

On Replit both services share the same proxied domain — API calls resolve automatically. For local development outside Replit, add a proxy entry in `artifacts/prepmergency/vite.config.ts` pointing `/api` to the API server port (set via `PORT` env var, e.g. `PORT=4000`).

### Typecheck

```bash
pnpm run typecheck
```

### Build all packages

```bash
pnpm run build
```

### Regenerate API client (after changing `openapi.yaml`)

```bash
pnpm --filter @workspace/api-spec run codegen
```

---

## Environment Secrets

Set via `.env` in `artifacts/api-server/` or via Replit Secrets. The server will not start if required secrets are missing.

| Secret | Required | Description |
|--------|----------|-------------|
| `DATABASE_URL` | **Yes** | PostgreSQL connection string |
| `SESSION_SECRET` | **Yes** | JWT signing key — any long random string (32+ chars) |
| `RESEND_API_KEY` | **Yes** | Transactional email for OTP codes via [Resend](https://resend.com) |
| `RESEND_FROM_EMAIL` | Optional | From address (e.g. `PrepMergency <hello@prepmergency.com>`). Falls back to `onboarding@resend.dev` if unset. |
| `ADMIN_SECRET` | **Yes** | Bearer token protecting admin-only API routes |
| `PAYFAST_PASSPHRASE` | **Yes** | PayFast ITN signature passphrase |
| `KIT_API_KEY` | Optional | Kit.com API key — subscriber sync on user signup |
| `KIT_API_SECRET` | Optional | Kit.com API secret |
| `KIT_FORM_ID` | Optional | Kit.com form ID to add new subscribers to |
| `KIT_FREE_TAG_ID` | Optional | Kit.com numeric tag ID applied to free users |
| `KIT_PRO_TAG_ID` | Optional | Kit.com numeric tag ID applied on Pro upgrade |

If Kit.com vars are absent, subscriber sync is silently skipped — the app works fully without them.

---

## Seed Scripts

All seed scripts live in `artifacts/api-server/src/scripts/`. Run via:

```bash
pnpm tsx artifacts/api-server/src/scripts/<script-name>.ts
```

| Script | What it does |
|--------|-------------|
| `seed-mcq-questions.ts` | Inserts MCQ questions across subject categories |
| `seed-calmer-activities.ts` | Inserts calmer Life Skills offline activities (calm-energy subset) |
| `seed-wellness-activities.ts` | Inserts wellness-themed lesson activities |
| `seed-community-lessons.ts` | Seeds 32 example community lessons |

---

## Contributing

PrepMergency is actively developed. Contributions, bug reports, and feature ideas are welcome.

### Code style

- **TypeScript throughout** — minimise `any`; prefer strong types
- **No secrets in code** — use `.env` or Replit Secrets
- **No learner data** — teacher emails only; no tracking, no ads, no third-party sharing
- **Mobile-first** — design and test at 390px viewport width first; desktop is a bonus
- **API spec first** — add or change API routes by editing `lib/api-spec/openapi.yaml` then re-running Orval codegen
- **Schema changes** — use `drizzle-kit push` (no migration files generated)

### Opening a pull request

1. Fork the repo and create a feature branch: `git checkout -b feat/your-feature`
2. Make your changes; run `pnpm run typecheck` and `pnpm run build` before committing
3. Open a PR with a clear description of what changed and why
4. Link any related issues

### Reporting a bug

Open a GitHub Issue with:
- What you expected to happen
- What actually happened
- Steps to reproduce (device, browser, and OS if relevant)

---

## Licence

PrepMergency is source-available for reference and contribution. Commercial use, redistribution, or hosting of your own instance requires written permission from the author.

For licensing enquiries, contact: [hello@prepmergency.com](mailto:hello@prepmergency.com)

---

*Built by and for teachers. PrepMergency — because no lesson should be a disaster.*
