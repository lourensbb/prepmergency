# PrepMergency

A mobile-first Progressive Web App that generates emergency classroom lesson plans using AI. Targets teachers who need an activity ready to teach with minimal lead time.

---

## Prerequisites

- Node.js 24+
- pnpm 9+
- PostgreSQL (auto-provisioned on Replit; supply `DATABASE_URL` locally)

---

## Install and run

```bash
pnpm install
```

Start each service in a separate terminal:

```bash
# API server
pnpm --filter @workspace/api-server run dev

# Frontend
pnpm --filter @workspace/prepmergency run dev
```

---

## Environment secrets

| Secret | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | JWT signing key |
| `RESEND_API_KEY` | Yes | Transactional email via Resend |
| `ADMIN_SECRET` | Yes | Protects admin-only API routes |
| `KIT_API_KEY` | Optional | Kit.com email list sync |
| `KIT_FORM_ID` | Optional | Kit.com form ID |

The server will not start if any required secret is missing.

---

For the full user guide, visit **/docs** in the running app.
