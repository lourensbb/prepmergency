# Workspace

## Overview

This project is a pnpm workspace monorepo using TypeScript, designed to create a mobile-first React + Vite application called "PrepMergency." PrepMergency allows teachers to generate emergency classroom lesson plans using AI. The project aims to provide a robust, scalable, and user-friendly platform for educators.

**Key Capabilities:**
- AI-powered lesson plan generation.
- Mobile-first, responsive user interface.
- Offline library for instant lesson access.
- User authentication and lesson logging.
- Community features for sharing and rating lessons.
- MCQ Quiz and Missions modules for engaging content.
- Teacher-controlled step-by-step lesson reveal (3 taps to build full lesson).
- "The Break Room" post-lesson space (warm amber/coffee aesthetic, save/share/rate/community/"Get Promoted").
- "Get Promoted" (formerly "Go Pro") upgrade path throughout the app.

## User Preferences

- Iterative development; ask before major refactors.
- Mobile-first South African teacher audience; keep language simple.
- Claude Haiku (not OpenAI) for in-app AI features.
- drizzle-kit push for schema changes (no migration files).
- Deep navy dark mode theme (#0D1B2A / #162032 / #FF6B35 orange CTA).

## System Architecture

The project is structured as a pnpm monorepo, separating deployable applications (`artifacts/`) from shared libraries (`lib/`) and utility scripts (`scripts/`).

**Technology Stack:**
- **Monorepo:** pnpm workspaces
- **Node.js:** 24
- **TypeScript:** 5.9
- **API Framework:** Express 5
- **Database:** PostgreSQL with Drizzle ORM
- **Validation:** Zod (`zod/v4`), `drizzle-zod`
- **API Codegen:** Orval (from OpenAPI spec)
- **Build:** esbuild (CJS bundle)
- **Frontend:** React + Vite

**Core Architectural Decisions:**
- **TypeScript & Composite Projects:** Every package extends `tsconfig.base.json` with `composite: true` for robust type-checking across the monorepo.
- **API Design:** The API server (`artifacts/api-server`) uses Express 5, with routes organized in `src/routes/`. It utilizes generated Zod schemas for validation and Drizzle ORM for database interactions.
- **Frontend Design (`artifacts/prepmergency`):**
    - Mobile-first React + Vite app with a 5-tab bottom navigation (Home, Browse, Library, Saved, Community).
    - Deep navy dark mode theme (`#0D1B2A` background, `#162032` cards, `#FF6B35` orange CTA).
    - Uses React Query hooks for API interactions.
    - Offline library (`src/lib/offline-library.ts`) with 30 pre-seeded activities for instant "Chaos Mode" and as a fallback.
    - LocalStorage persistence for saved lessons.
    - Filtering options for `timeAvailable`, `classSize`, and `classEnergy` using tap buttons.
- **Authentication:** JWT tokens (30-day expiry) stored in localStorage. Implements a free quota of 3 anonymous AI lessons, followed by an OTP-based registration flow. Uses Resend for email delivery.
- **Security:**
    - **Rate Limiting:** Implemented globally (200 req/15 min/IP), and specifically for auth and lesson generation endpoints, with different limits for anonymous vs. authenticated users.
    - **HTTP Security Headers:** `helmet` is used with a custom CSP.
    - **Error Handling:** Global Express error handler provides generic messages in production and detailed messages in development.
    - **OTP Security:** OTPs are single-use and expire after 10 minutes.
- **Lesson Logging & Ratings:** Detailed logging of lesson usage, including star ratings and reviews. Supports a "Secret Weapon" badge for highly-rated lessons.
- **Community Features:** Includes trending lessons, user upvoting, and integration with Skool for community discussions.
- **MCQ Quiz Engine:** Features 86 seeded questions across 10 categories, with Quick Quiz and Challenge modes, scoring, and user stats tracking.
- **Missions Module:** Contains 26 standard and 10 dual-tech static missions. Includes a "Voice Emergency" feature using Web Speech API for matching missions.

## Caius Dent — App Mascot

Caius is the PrepMergency character mascot — a warm, slightly chaotic young teacher who lives throughout the app and provides encouragement to stressed teachers. He appears via the `MascotSlot.tsx` component which accepts a `mood` prop.

**Current assets in `artifacts/prepmergency/public/`:**
| File | Mood prop | Placement |
|------|-----------|-----------|
| `caius-dent.jpg` | `idle` | Home hero, Break Room, avatar baseline |
| `caius-thinking.png` | `thinking` | Generating screen (step 2) |
| `caius-searching.png` | _(pending: browsing)_ | Browse page (not yet wired) |
| `caius-encouragement.mp4` | _(video)_ | Home exploration card |
| `caius-let-me-see.mp4` | _(video)_ | Rescue overlay countdown ("Let me see what I can do for you.") |
| `caius-wait-here.mp4` | _(video)_ | Generating screen footer ("Wait here… I'll be right back.") |
| `caius-hmm.mp4` | _(video)_ | Voice Emergency matching screen ("Hmmm, let me think about this.") |
| `caius-greet.mp4` | _(video)_ | Voice Emergency idle screen ("Hi, sorry I'm late — how can I help you?") |
| `caius-pointing.png` | `pointing` | Upgrade page hero nudge (winking, pointing at teacher) |
| `caius-subscribe.png` | _(subscribe)_ | ProNudge + SaveNudge banner header (intense close-up, "It is time — you have to subscribe") |

**To add a new mood:**
1. Drop PNG into `public/` named `caius-[mood].png`
2. Add entry to `IMAGES` map in `MascotSlot.tsx`
3. Add to `MascotSlotProps` type union
4. Optionally add to `BUBBLES` map for default speech text

**Full character brief:** `attached_assets/caius-dent-lovable-brief.md`

**Upcoming poses needed:** `caius-happy.png`, `caius-listening.png`, `caius-celebrate.png`, `caius-sorry.png`, `caius-pointing.png`

## External Dependencies

- **AI Integrations (via Replit AI Integrations):**
    - OpenAI (gpt-5.2) for server-side lesson generation.
    - Anthropic Claude (claude-haiku-4-5) for teaching tips.
- **Database:** PostgreSQL
- **Email Service:** Resend (for OTP delivery)
- **Community Platform:** Skool (configurable URL)
- **Email List Sync (Optional):** Kit.com (ConvertKit)