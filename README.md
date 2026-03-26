# PrepMergency

Emergency lesson generator for teachers. AI builds a complete, ready-to-teach classroom activity in under 60 seconds — no prep, no printing, no internet required in the classroom.

For the full user guide, visit **/docs** inside the running app.

---

## Prerequisites

- Node.js 24+
- pnpm 9+
- PostgreSQL (auto-provisioned on Replit; supply `DATABASE_URL` locally)

---

## Install

```bash
pnpm install
```

---

## Run (development)

Start both services in separate terminals:

```bash
# API server (port defined by $PORT, defaults to 8080)
pnpm --filter @workspace/api-server run dev

# Frontend (port defined by $PORT, defaults to 5173)
pnpm --filter @workspace/prepmergency run dev
```

---

## Environment Secrets

| Secret | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | JWT signing key (any long random string) |
| `RESEND_API_KEY` | Yes | Email delivery via [Resend](https://resend.com) |
| `ADMIN_SECRET` | Yes | Protects admin-only API routes |
| `KIT_API_KEY` | Optional | Kit.com (ConvertKit) API key — email list sync |
| `KIT_FORM_ID` | Optional | Kit.com form ID — email list sync |

The server refuses to start if any **required** secret is missing.

---

## Database

```bash
# Push schema changes (safe, idempotent)
pnpm --filter @workspace/db run db:push

# Seed MCQ questions
pnpm --filter @workspace/api-server run seed:mcq

# Seed community lessons
pnpm --filter @workspace/api-server run seed:library
```

---

## Build (production)

```bash
# Type-check all packages
pnpm run typecheck

# Build API server bundle
pnpm --filter @workspace/api-server run build

# Build frontend
pnpm --filter @workspace/prepmergency run build
```

---

## Project Structure

```
artifacts/
  api-server/       Express 5 API (AI generation, auth, community, quiz, payments)
  prepmergency/     React + Vite frontend (mobile-first PWA)
lib/
  db/               Drizzle ORM schema + PostgreSQL client
  api-spec/         OpenAPI 3.1 spec + Orval codegen
  api-client-react/ Generated React Query hooks
  api-zod/          Generated Zod request/response schemas
scripts/            One-off utility scripts
```

---

## Tech Stack

- **Frontend**: React 19, Vite, VitePWA, TanStack Query
- **Backend**: Express 5, Drizzle ORM, PostgreSQL
- **AI**: OpenAI GPT (lesson generation) + Anthropic Claude (teaching tips)
- **Auth**: OTP email codes → 30-day JWT (no passwords)
- **Payments**: PayFast (South Africa) — R365/year Pro plan
- **Email**: Resend (transactional) + Kit.com (marketing list)

---

See **[/docs](https://lesson-generator.replit.app/docs)** for the full teacher user guide.
