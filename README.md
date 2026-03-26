# PrepMergency 🚨

> **The emergency button every teacher needs.** In under 60 seconds — sometimes with one tap — you have a complete, ready-to-teach classroom activity. No printing. No projector. No preparation. Just your phone and a class of learners.

PrepMergency is a mobile-first Progressive Web App (PWA) built for South African teachers (and every teacher globally) who face that moment: the supply teacher arrives with nothing prepared, the plan collapses at 8:45am, or the class finishes 20 minutes early. PrepMergency is the emergency button for exactly those moments.

---

## Table of Contents

1. [Who It's For](#who-its-for)
2. [Feature Overview](#feature-overview)
3. [New-User Walkthrough](#new-user-walkthrough)
4. [Content Inventory](#content-inventory)
5. [Pricing](#pricing)
6. [Tech Stack](#tech-stack)
7. [Architecture](#architecture)
8. [Developer Setup](#developer-setup)
9. [Environment Secrets](#environment-secrets)
10. [Seed Scripts](#seed-scripts)
11. [Contributing](#contributing)

---

## Who It's For

- **Supply / cover teachers** who arrive with no lesson plan
- **Permanent teachers** whose plan falls apart mid-lesson
- **Under-resourced schools** where technology, printing, or projectors are unreliable
- **Any teacher** who needs 5–45 minutes filled — productively — right now

No learner data is ever collected. Teachers sign in with their name and email only.

---

## Feature Overview

PrepMergency ships **26 live features** across lesson generation, missions, quizzes, community, and account management.

### Lesson Generation

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Chaos Mode** | One tap → instant lesson from the 30-item offline library. Zero loading, zero API call. Works without internet. |
| 2 | **AI Lesson Generator** | Describe your class, pick filters, get a fully structured lesson in ~10 seconds. Powered by GPT. |
| 3 | **Voice Emergency Mode** | Speak your situation aloud ("Grade 9, 20 minutes, they finished the test"). The app transcribes your voice and generates a lesson in ~5 seconds. |
| 4 | **Lesson Cards** | Full-screen activity cards: opening script, authority tip, numbered steps, extension task, time guide, category badge. |
| 5 | **"Give Me Another"** | Regenerate instantly — new random from library (Chaos) or new AI call (Browse). |
| 6 | **Filters** | Time available (10 / 20 / 30 / 45 min), class size (small / medium / large), class energy (calm / normal / high). |

### Library & Search

| # | Feature | Description |
|---|---------|-------------|
| 7 | **Lesson Library** | Browse all community-submitted lessons with search, category filter, and star ratings. |
| 8 | **Saved Lessons** | Save any lesson locally to your device. Instant access, no login required, works offline. |
| 9 | **Search** | Full-text search across the lesson library with debounce and live results. |
| 10 | **Star Ratings** | Rate any lesson 1–5 stars. Average rating displayed on library cards. |

### Missions

| # | Feature | Description |
|---|---------|-------------|
| 11 | **The Missions (26 Standard)** | 26 individual 10–20 minute paper-and-pen missions. No tech needed. |
| 12 | **Dual-Tech Missions (10)** | 10 missions that work in both fully-offline and partially-connected classrooms. Each has a paper fallback built in. |

### Quizzes

| # | Feature | Description |
|---|---------|-------------|
| 13 | **MCQ Quiz Engine** | 86 multiple-choice questions across 10 subject categories. Adaptive difficulty (easy / medium / hard). |
| 14 | **Category Performance Tracking** | After each session, your correct/total per category is saved. Weak areas shown in results. |
| 15 | **XP System** | Earn XP for correct answers. Shown on results screen to motivate re-play. |

### Community

| # | Feature | Description |
|---|---------|-------------|
| 16 | **Community Feed** | Browse lessons shared by other teachers. Upvote your favourites. |
| 17 | **Submit a Lesson** | Share a lesson you generated or created with the entire PrepMergency community. |
| 18 | **Trending** | See which lessons are most upvoted this week. |

### Account & Auth

| # | Feature | Description |
|---|---------|-------------|
| 19 | **OTP Login** | Sign up / sign in with name + email only. We email a 6-digit one-time code — no password to forget. Session lasts 30 days. |
| 20 | **Quota System** | Anonymous: 5 free AI lessons. Registered: 5 + 10 bonus = 15 total. Pro: unlimited. |
| 21 | **Go Pro (PayFast)** | Upgrade to PrepMergency Pro for R365/year (~$20 USD). Processed via PayFast, billed in ZAR. |
| 22 | **Onboarding** | 5-screen guided intro on first launch: what the app does, how Chaos Mode works, how to sign up, what Pro includes. |

### Sharing & Export

| # | Feature | Description |
|---|---------|-------------|
| 23 | **Share a Lesson** | One-tap share via WhatsApp, email, or any share sheet on your phone. |
| 24 | **Export to Google Sheets** | Export your lesson library to a connected Google Sheet with one tap. |

### App & UX

| # | Feature | Description |
|---|---------|-------------|
| 25 | **PWA / Installable** | Add to your home screen on iOS or Android. Works offline for saved lessons and Chaos Mode. |
| 26 | **Light / Dark Mode** | Toggle between light and dark theme. Preference saved locally — survives refresh and reinstall. |

---

## New-User Walkthrough

*Written for a non-technical teacher. You only need your phone.*

### Step 1 — Open the app

Go to [https://lesson-generator.replit.app](https://lesson-generator.replit.app) in your phone's browser. You can also tap **"Add to Home Screen"** to install it like a regular app — no App Store needed.

### Step 2 — Skip or complete the onboarding

A 5-screen intro explains the main features. Swipe through or tap **"Skip"** to go straight to the home screen.

### Step 3 — Try Chaos Mode first

Tap the big **"🚨 Chaos Mode"** button. Instantly — no loading — you have a ready-to-teach activity. Read the card to your class. Done.

### Step 4 — Generate with AI

Tap the **Browse** tab at the bottom. Choose how long you have, your class size, and their energy level. Tap **"Generate Lesson"**. In about 10 seconds you have a custom lesson built by AI.

### Step 5 — Create a free account

After 5 free AI generations, you'll be prompted to sign up. Enter your name and email — we send a 6-digit code to your inbox. No password. Signing up gives you **10 bonus credits** (15 total). Sessions last 30 days.

### Step 6 — Explore the tabs

| Tab | What it does |
|-----|-------------|
| **Home** | Chaos Mode, quick actions, rating widget, community feed preview |
| **Browse** | AI lesson generator with filters |
| **Library** | 30+ offline activities, all missions, community lessons |
| **Saved** | Your saved lessons — accessible offline |
| **Community** | Browse, upvote, and submit lessons |

### Step 7 — Go Pro (optional)

When you've used your free credits, upgrade to Pro for R365/year. Tap **"Go Pro"** (bottom-left of the home screen) and complete payment via PayFast. Pro unlocks unlimited lesson generation.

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

### 36 Missions (The Missions Module)

**26 Standard Missions** (paper-and-pen, individual or pair work):

| # | Title |
|---|-------|
| 1 | The Silent Architect |
| 2 | The 5-Word Story Swap |
| 3 | The Reverse Dictionary |
| 4 | The Micro-Journalist |
| 5 | The Brand Master |
| 6 | The Emoji Translator |
| 7 | The Desk Archaeologist |
| 8 | The Sentence Surgeon |
| 9 | The Shadow Sketcher |
| 10 | The Alphabet List (Quiet Edition) |
| 11 | The Advice Column |
| 12 | The Geometric Animal |
| 13 | The Dream Schedule |
| 14 | The 6-Word Memoir |
| 15 | The Invention of Necessity |
| 16 | The Silent Interviewer |
| 17 | The Dictionary of One |
| 18 | The Reverse Engineering |
| 19 | The Empathy Map |
| 20 | The 100-Year Map |
| 21 | The Logical Chain |
| 22 | The Brand New Color |
| 23 | The Moral Compass |
| 24 | The Blueprint of Calm |
| 25 | The Word Architect |
| 26 | The Time Capsule List |

**10 Dual-Tech Missions** (work with or without devices — each has a paper fallback):

| # | Title |
|---|-------|
| 1 | The Keyhole View |
| 2 | The Live-Action Mime |
| 3 | The Mental Math Relay |
| 4 | The Blindspot Guesser |
| 5 | The Whisper Syndicate |
| 6 | The Forensic Botanist |
| 7 | The Paper Trail |
| 8 | The 6-Panel Comic |
| 9 | The Blindfold Symphony |
| 10 | The Human Protractor |

### MCQ Quiz — 86 Questions across 10 Categories

| Category | Approx. Questions |
|----------|-----------|
| Science | ~10 |
| Geography | ~9 |
| English | ~9 |
| Life Skills | ~9 |
| Storytelling | ~8 |
| Drawing | ~8 |
| History | ~8 |
| Logic | ~8 |
| Debate | ~8 |
| Maths | ~9 |

Difficulties: **Easy · Medium · Hard** (each question tagged). Category performance tracked per user after each session.

### Community Lessons

22 community lessons seeded at launch. Teachers can submit more from the Community tab. Lessons are upvoteable, searchable, and filterable by category and star rating.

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
| **Anonymous** | Free | 5 total | Chaos Mode, Missions, MCQ Quiz, Library browsing |
| **Free (registered)** | Free | 15 total (5 + 10 signup bonus) | Above + Saved lessons, community submission, OTP login |
| **Pro** | **R365 / year** (~$20 USD) | **Unlimited** | Everything + Voice Emergency, unlimited AI generation, priority support |

Payment is processed via **PayFast** (South African payment gateway). Bills in ZAR; PayFast handles multi-currency conversion for international users.

**Future (planned):** School licence — per-school flat rate, multiple teacher accounts, admin dashboard.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, React Query (TanStack Query v5) |
| Styling | CSS custom properties (HSL colour tokens), no CSS framework |
| PWA | Vite PWA plugin — service worker, manifest, offline caching |
| Backend | Express 5, TypeScript, Node.js 24 |
| Database | PostgreSQL (Replit-provisioned), Drizzle ORM, Zod validation |
| AI — Lessons | OpenAI GPT-5.2 via Replit AI Integrations (no user API key needed) |
| AI — Tips | Anthropic Claude Haiku (claude-haiku-4-5) via Replit AI Integrations |
| Auth | OTP email via Resend, JWT signing via `jose`, 30-day sessions |
| Payments | PayFast Buy Now form (R365 ZAR/year) |
| Email marketing | Kit.com (optional — subscriber sync on signup) |
| Monorepo | pnpm workspaces (Node 24, TypeScript 5.9) |
| API codegen | Orval (OpenAPI spec → React Query hooks + Zod schemas) |
| Build | esbuild (API server, ESM bundle → `.mjs`), Vite (frontend) |

---

## Architecture

```
artifacts-monorepo/
├── artifacts/
│   ├── api-server/          # Express 5 API (PORT env var)
│   └── prepmergency/        # React + Vite PWA (preview path: /)
├── lib/
│   ├── api-spec/            # OpenAPI spec + Orval codegen config
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   ├── db/                  # Drizzle ORM schema + DB connection
│   ├── integrations-openai-ai-server/
│   ├── integrations-openai-ai-react/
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
    ├── Helmet (security headers)
    ├── JWT auth middleware (Authorization: Bearer <token>)
    ├── Routes: /api/lesson · /api/library · /api/mcq · /api/community
    │          /api/auth · /api/payfast · /api/export · /api/reviews ...
    └── Drizzle ORM → PostgreSQL
```

### Auth flow

1. User enters name + email → `POST /api/auth/request-otp`
2. Server emails a 6-digit code via Resend
3. User enters code → `POST /api/auth/verify-otp`
4. Server returns a signed 30-day JWT
5. Client stores JWT in `localStorage` under key `prepmergency_session`
6. All subsequent API calls include `Authorization: Bearer <token>`

### Quota logic

| User type | Limit | Mechanism |
|-----------|-------|-----------|
| Anonymous | 5 | Per `anon_id` cookie |
| Free registered | `5 + bonusCredits` (default 15) | `users.freeUsageCount` DB column |
| Pro | Unlimited | `users.isPro = true` bypasses check |

When quota is hit, API returns `403 { error: "quota_exceeded" }`. The client shows the Benefits or Upgrade page depending on login state.

---

## Developer Setup

### Prerequisites

- Node.js 24+
- pnpm 9+
- PostgreSQL (auto-provisioned on Replit; for local dev supply `DATABASE_URL`)

### Install

```bash
git clone <repo-url>
cd <repo>
pnpm install
```

### Run (two terminals)

```bash
# Terminal 1 — API server
pnpm --filter @workspace/api-server run dev

# Terminal 2 — Frontend
pnpm --filter @workspace/prepmergency run dev
```

On Replit, both services share the same proxied domain — API calls resolve automatically. For local development outside Replit, you will need to set `VITE_API_ORIGIN` or add a `server.proxy` entry in `artifacts/prepmergency/vite.config.ts` pointing `/api` to the API server's port. The API server reads its port from the `PORT` environment variable (set this before starting, e.g. `PORT=4000`).

### Typecheck entire monorepo

```bash
pnpm run typecheck
```

### Build all packages

```bash
pnpm run build
```

---

## Environment Secrets

Set via `.env` in `artifacts/api-server/` or via Replit Secrets. The server **will not start** if any required secret is missing.

| Secret | Required | Description |
|--------|----------|-------------|
| `DATABASE_URL` | **Yes** | PostgreSQL connection string |
| `SESSION_SECRET` | **Yes** | JWT signing key — any long random string (32+ chars) |
| `RESEND_API_KEY` | **Yes** | Transactional email for OTP codes via [Resend](https://resend.com) |
| `ADMIN_SECRET` | **Yes** | Bearer token protecting admin-only API routes |
| `KIT_API_KEY` | Optional | Kit.com API key — enables email subscriber sync on user signup |
| `KIT_FORM_ID` | Optional | Kit.com form ID to add new subscribers to |
| `KIT_PRO_TAG_ID` | Optional | Kit.com tag ID applied when a user upgrades to Pro |

If Kit.com vars are absent, subscriber sync is silently skipped — the app works fully without them.

---

## Seed Scripts

All seed scripts live in `artifacts/api-server/src/scripts/`. Run via:

```bash
pnpm tsx artifacts/api-server/src/scripts/<script-name>.ts
```

| Script | What it does |
|--------|-------------|
| `seed-mcq-questions.ts` | Seeds MCQ questions (target: 86 across 10 subject categories) |
| `seed-calmer-activities.ts` | Inserts the calmer Life Skills offline activities (calm-energy subset) |
| `seed-wellness-activities.ts` | Inserts wellness-themed lesson activities |

---

## Contributing

PrepMergency is a 3-week buildathon competition project. The codebase is intentionally lean and typed throughout.

- **No TypeScript `any`** — the codebase is fully typed end-to-end
- **No environment variables stored in code** — use `.env` or Replit Secrets
- **No learner data** — teacher emails only; no tracking, no ads, no third-party sharing
- **Mobile-first** — design and test on 390px viewport first; desktop is a bonus
- **API spec first** — add or change API routes by editing `lib/api-spec/openapi.yaml` and re-running Orval codegen

For the full in-app user guide, visit **/docs** inside the running app.

---

*Built by and for teachers. PrepMergency — because no lesson should be a disaster.*
