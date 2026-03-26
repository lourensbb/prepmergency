# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: OpenAI via Replit AI Integrations (gpt-5.2, no user API key required) + Anthropic Claude via Replit AI Integrations (claude-haiku-4-5, for teaching tips)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── prepmergency/       # PrepMergency React + Vite frontend (at /)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   ├── integrations-openai-ai-server/  # OpenAI server-side client
│   ├── integrations-openai-ai-react/   # OpenAI React-side hooks
│   └── integrations-anthropic-ai/      # Anthropic Claude server-side client
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/prepmergency` (`@workspace/prepmergency`)

PrepMergency — a mobile-first React + Vite app that allows teachers to generate emergency classroom lesson plans using AI.

- Served at `/` (root preview path)
- Uses `useGenerateLesson` React Query hook from `@workspace/api-client-react`
- **5-tab navigation**: state-based tabs (Home / Browse / Library / Saved / Community) with a bottom nav bar — no URL routing
- **Offline library**: `src/lib/offline-library.ts` — 30 pre-seeded activities with `category` and `materialsNeeded` fields; used for instant Chaos Mode and as fallback when AI fails
- **Saved lessons**: `src/lib/saved-lessons.ts` — localStorage persistence with save/remove/isSaved/clear utilities
- **LessonCard**: `src/components/LessonCard.tsx` — full-screen overlay with category badge, time badge, opening script, authority tip, numbered steps, extension, timing, Save button, "Give me another" button
- **Pages**: `Home.tsx` (landing), `Browse.tsx` (filter + AI generate), `Saved.tsx` (localStorage list), `Library.tsx` (lesson library), `Community.tsx` (trending feed, Skool CTA, upvoting)
- Theme: deep navy dark mode (#0D1B2A background, #162032 cards, #FF6B35 orange CTA) — always dark, activated via `document.documentElement.classList.add("dark")` in `main.tsx`
- Filters: timeAvailable ("10"|"20"|"30"|"45") + classSize ("small"|"medium"|"large") + classEnergy ("calm"|"normal"|"high", default "normal") — tap buttons, not dropdowns
- Chaos Mode: one-tap instant lesson pulled from offline library — NO API call, zero loading
- "Give me another": if from chaos → new random library lesson (instant); if from browse → re-calls API with same filters (falls back to library on error)
- Activity categories: Debate, Storytelling, Logic, Life Skills, Drawing, Group Game (color-coded badges)

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /healthz`; `src/routes/lesson.ts` exposes `POST /api/generate-lesson`
- Depends on: `@workspace/db`, `@workspace/api-zod`, `@workspace/integrations-openai-ai-server`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.mjs`)

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec. Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useGenerateLesson`, `useHealthCheck`).

### `lib/integrations-openai-ai-server` (`@workspace/integrations-openai-ai-server`)

Server-side OpenAI client configured via Replit AI Integrations. Exports `openai` client instance. Env vars `AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY` are automatically provisioned.

### `lib/integrations-openai-ai-react` (`@workspace/integrations-openai-ai-react`)

React-side OpenAI integration hooks (voice chat, etc.).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`.

## Auth System

- **Strategy**: JWT tokens (30-day expiry), stored in localStorage key `prepmergency_session`
- **Free quota**: 3 anonymous AI lessons, tracked in `prepmergency_free_usage` localStorage
- **Registration gate**: after 3 free AI generates, `AuthGate` overlay fires requiring registration
- **OTP flow**: register → email OTP sent → verify → JWT issued; no passwords
- **Email provider**: Resend (env secret `RESEND_API_KEY`); falls back to console log in dev
- **JWT signing key**: `SESSION_SECRET` env var

### Auth API Routes (`/api/auth/*`)
- `POST /api/auth/register` — create account (name, email, school?, subjectArea?, referredBy?, freeUsageCount?)
- `POST /api/auth/request-otp` — request OTP for existing email (login)
- `POST /api/auth/verify-otp` — verify OTP, returns `{ token, user }`
- `GET /api/auth/me` — get current user (requires Bearer token)

### Auth Middleware
- `authMiddleware` — validates Bearer JWT, attaches `req.user` or returns 401
- `optionalAuth` — attempts JWT validation but doesn't block if missing

### Frontend Auth
- `src/lib/auth.ts` — localStorage helpers, API calls for register/requestOTP/verifyOTP
- `src/contexts/AuthContext.tsx` — React context: session, user, login(), logout(), checkAndConsumeQuota()
- `src/components/AuthGate.tsx` — full-screen registration+OTP UI (register or login mode)
- `checkAndConsumeQuota()` returns "ok" (proceeds to generate) or "gate" (show AuthGate)
- After auth success, pending lesson generation is auto-triggered with stored filters

## API Endpoints

- `GET /api/healthz` — health check
- `POST /api/generate-lesson` — generate an emergency lesson plan with filters
  - Body: `{ timeAvailable: "10" | "20" | "30" | "45", classSize: "small" | "medium" | "large", classEnergy?: "calm" | "normal" | "high" }`
  - Returns: `LessonPlan` (see fields below)
- `POST /api/chaos-lesson` — AI-generated lesson with no filters (used as secondary fallback; primary Chaos Mode now serves from offline library)
  - No body required; returns same `LessonPlan` schema
- `POST /api/lesson-logs` — create a lesson log (requires auth)
  - Body: `{ lessonId, lessonTitle, usedAt (ISO), starRating (1-5), reviewText?, recommended? }`
  - Returns: created `LessonLog`
- `GET /api/lesson-logs/my` — get current user's lesson history (requires auth)
  - Returns: array of `LessonLog`
- `GET /api/lessons/:lessonId/rating` — get aggregate rating for a lesson
  - Returns: `{ lessonId, averageRating, totalLogs }`
- `GET /api/community/trending` — community feed: top 3 trending lessons by votes (past week) + 5 community-recommended lessons
  - Returns: `{ trending: CommunityLessonRecord[], recommended: CommunityLessonRecord[], userVotes: number[], skoolUrl: string }`
  - Optional auth (userVotes populated when logged in)
- `POST /api/community/votes/:lessonId` — toggle upvote on a lesson (requires auth)
  - Returns: `{ voted: boolean, lessonId: number }`

## Lesson Logging & Ratings

- **lesson_logs table**: `lib/db/src/schema/lesson-logs.ts` — id, userId, lessonId (slug from title), lessonTitle, usedAt, starRating (1-5), reviewText (max 280 chars), recommended (bool)
- **Star rating labels**: 1=Waste of time, 2=Not completely useless, 3=This one worked, 4=Surprisingly successful, 5=Secret Weapon (🏆)
- **lesson-id utility**: `src/lib/lesson-id.ts` — `lessonSlug(lesson)` generates consistent slug from lesson title
- **LogLessonSheet**: `src/components/LogLessonSheet.tsx` — bottom-sheet modal for logging a lesson (date, star rating, review text, recommend toggle)
- **Lesson log history client**: `src/lib/lesson-logs.ts` — `fetchMyLogs()` fetches user's history from API
- **LessonCard integration**: "📋 Log lesson" button shown to logged-in users; aggregate rating badge shows on lesson card header
- **Saved tab History**: "📋 History" tab visible to logged-in users in `Saved.tsx` showing past logs ordered by date, with star badge (🏆 for Secret Weapon), review preview, recommended badge
- **Secret Weapon badge**: golden styling (#F59E0B) for 5-star rated lessons in history and on lesson cards (avg >= 4.5)

## LessonPlan Schema Fields
- `title` — short, punchy, memorable activity name
- `category` — enum: "Debate" | "Storytelling" | "Logic" | "Life Skills" | "Drawing" | "Group Game"
- `materialsNeeded` — one-liner, e.g. "Paper and pens. Nothing else."
- `openingScript` — word-for-word script teacher reads aloud in first 60 seconds
- `authorityTip` — one concrete classroom management action to take in first 2 minutes
- `teacherInstructions` — short, numbered, one sentence per step (scannable in <10 seconds), max 6-7 steps
- `timingBreakdown` — 3–5 timed phases with phase label (Hook / Main Activity / Sharing / Debrief)
- `extension` — what to do if learners finish early
- `learnerOutput` — what learners produce by the end
- `whyItWorks` — brief pedagogical rationale

## Community Feature

- **`community_votes` table**: `id`, `userId`, `lessonId`, `createdAt` — one vote per user per lesson (unique index)
- **Skool link**: Configured via `SKOOL_COMMUNITY_URL` env var (defaults to `https://skool.com` if not set). Change this to your actual Skool group URL without a redeploy.
- **Voting**: Anonymous users can view the feed but must log in to upvote; logged-in users can toggle votes (one per lesson)
- **Trending**: Top 3 most-upvoted lessons in the past 7 days; tiebroken by recency

## MCQ Quiz Engine

- **86 questions** seeded across 10 categories: Debate, Drawing, English, Geography, History, Life Skills, Logic, Science, Storytelling, Group Game
- **Modes**: Quick Quiz (10 Qs) and Challenge (15 Qs)
- **Filtering**: by category and difficulty (easy=1-2, medium=3, hard=4-5)
- **Scoring**: XP earned per correct answer, saved to `mcq_user_stats`; streak tracking
- **Attempts**: logged to `mcq_attempts` per user (fire-and-forget, non-blocking)
- **Seed scripts**: `artifacts/api-server/src/scripts/seed-mcq-questions.ts` (40 general questions), re-run is idempotent via `onConflictDoNothing`
- **API routes** (`/api/mcq/*`): `GET /mcq/categories`, `GET /mcq/questions`, `POST /mcq/attempts`, `GET /mcq/user-stats`

## Missions Module

- **26 standard missions** + **10 dual-tech missions** — all static data in `artifacts/prepmergency/src/lib/missions-library.ts`, zero API calls
- **Screens**: Landing (Browse / Random / Pick a Number / Dual-Tech toggle) → List → Card view with prev/next navigation
- **Voice Emergency** — mic button on Home screen (Web Speech API, Chrome/Edge). Falls back to text input on Safari/Firefox. Sends transcript to `POST /api/voice-missions`, returns 3 GPT-matched missions. Last 3 sessions saved to localStorage.

## Security

### Rate Limiting
- **Global**: 200 requests / 15 min per IP (all routes, `app.ts`)
- **`/register`, `/verify-otp`**: 5 requests / 15 min per IP
- **`/request-otp`**: 5 requests / 15 min per **email address** (falls back to IP if email invalid)
- **Lesson generation** (`/generate-lesson`, `/chaos-lesson`): 20/hr per IP for anonymous users; 60/hr per user ID for authenticated users. Limiters run **after** auth middleware — rate bucket is keyed on verified identity, not spoofable request headers.
- Trust proxy enabled (`app.set("trust proxy", 1)`) for accurate IP via Replit's reverse proxy

### HTTP Security Headers
- `helmet` applied with custom CSP permitting: self, PayFast, Google Fonts/CDN, Replit domains
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: no-referrer`

### Error Handling
- Global Express error handler returns `{ error: "Something went wrong. Please try again." }` in production
- Dev mode returns actual error message (no stack traces in production)

### OTP Security
- OTP codes are invalidated after first successful use (`otpHash` set to `null` in `verify-otp`)
- OTPs expire after 10 minutes (`otpExpiresAt`)

### Required Secrets (Replit Secrets)
The server **refuses to start** if any of these are missing (in all environments):
- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned by Replit)
- `SESSION_SECRET` — JWT signing key
- `RESEND_API_KEY` — Email delivery via Resend (free plan: 3,000 emails/month)
- `ADMIN_SECRET` — Protects `POST /api/admin/comments/:id/approve`

### Optional Secrets (reduced functionality if missing)
- `KIT_API_KEY` — Kit.com (ConvertKit) API key for email list sync
- `KIT_FORM_ID` — Kit.com form ID for subscriber sync

### Environment Variable Audit
All secrets are stored in Replit Secrets (never in `.env` files or hardcoded in source).
Public non-secret config (`SKOOL_COMMUNITY_URL`) is stored as a shared environment variable.

## Design Principles (per product brief)
- Paper and pens only — no tech, no printing required
- Three-phase structure: hook → doing → sharing/debrief
- Treat teenagers as near-adults — no infantilising language
- No subject-specific content, no silent reading, no politically sensitive topics
- No activities pitting learners against each other individually
- Max 3 taps to get a lesson card (Chaos Mode is 1 tap)
