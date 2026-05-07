# RenewRadar

**Never miss a contract renewal again.**

RenewRadar tracks your vendor contracts and software subscriptions and sends you email and Slack reminders before anything auto-renews — with enough lead time to cancel or renegotiate.

## Stack

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Database:** PostgreSQL via Prisma ORM
- **Auth:** NextAuth v4 — magic-link email + optional Google OAuth
- **Email:** Resend
- **Styling:** Tailwind CSS
- **Hosting target:** Vercel (with Vercel Cron for daily reminders)
- **Testing:** Vitest (core date logic)

## Project structure

```
/app              – Next.js App Router pages and API routes
  /api/auth       – NextAuth handler
  /api/contracts  – CRUD endpoints for contracts
  /api/preferences – Notification preferences endpoint
  /api/cron/reminders – Daily cron job (Vercel Cron)
  /auth/signin    – Sign-in page
  /dashboard      – Main dashboard
  /contracts/new  – Add contract
  /contracts/[id] – Contract detail + edit
  /settings       – Notification preferences
/components       – React components
  /ui             – Reusable primitives (Button, Input, Badge)
/lib              – Shared utilities
  prisma.ts       – Prisma client singleton
  auth.ts         – NextAuth configuration
  dates.ts        – Date helpers (pure, tested)
  email.ts        – Resend email sender
  slack.ts        – Slack webhook sender
  validations.ts  – Zod schemas
/prisma           – Prisma schema
```

## Getting started

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/renewradar.git
cd renewradar
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
# Edit .env and fill in all required values
```

### 3. Set up the database

```bash
# Push the Prisma schema to your database
npm run db:push

# Or run migrations (for production)
npm run db:migrate
```

### 4. Run locally

```bash
npm run dev
# Open http://localhost:3000
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | ESLint |
| `npm test` | Run Vitest tests |
| `npm run db:push` | Sync Prisma schema to DB |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:studio` | Open Prisma Studio |

## Environment variables

Copy `.env.example` to `.env` and fill in:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | ✅ | Random secret for session encryption |
| `NEXTAUTH_URL` | ✅ | Your deployment URL (e.g. `https://renewradar.app`) |
| `RESEND_API_KEY` | ✅ | Resend API key for sending emails |
| `EMAIL_FROM` | ✅ | Verified sender address in Resend |
| `CRON_SECRET` | ✅ | Secret for securing the cron endpoint |
| `GOOGLE_CLIENT_ID` | Optional | For Google OAuth sign-in |
| `GOOGLE_CLIENT_SECRET` | Optional | For Google OAuth sign-in |

## Deploying to Vercel

1. Push to GitHub and connect the repo to Vercel.
2. Add all environment variables in the Vercel dashboard (Settings → Environment Variables).
3. Set `NEXTAUTH_URL` to your production domain (e.g. `https://renewradar.vercel.app`).
4. The `vercel.json` file configures a daily cron job at 08:00 UTC — no extra setup needed.
5. Run `npm run db:migrate` against your production database after first deploy.

## Security & Privacy notes

### Data stored

- **User accounts:** email address, name, profile image (from OAuth providers).
- **Contracts:** vendor name, description, renewal date, notice period, annual value (optional), notes, and status. Contract value and notes are stored in plain text in the database — do not store passwords or payment credentials in the notes field.
- **Notification preferences:** email toggle, Slack webhook URL (treat the webhook URL as a secret), and reminder windows.
- **Notification logs:** channel, days-before-renewal, success/error flag, and timestamp. No PII is logged.

### What is NOT stored

- Contract files or attachments (out of scope for v1).
- Payment card numbers or banking credentials.
- Passwords (NextAuth handles auth — no passwords are ever stored).

### Authentication

NextAuth with database sessions. Magic-link email and optional Google OAuth. Session tokens are stored in the database (hashed). Sessions expire after 30 days.

**TODO before production:** Review the NextAuth session table periodically and add cleanup for expired sessions.

### API security

- All API routes check `getServerSession` before any DB operation.
- Ownership checks prevent cross-account data access (user can only see/edit their own contracts).
- The `/api/cron/reminders` endpoint is protected by a `CRON_SECRET` bearer token.
- Input validation uses Zod on every write endpoint.

### Known limitations / TODOs before production

- **Rate limiting:** No rate limiting on auth or API routes. Add Vercel's rate-limit middleware or use Upstash Ratelimit before going public.
- **Multi-user teams:** v1 is single-user only (per account). Team sharing requires a separate `Team` model.
- **Slack webhook security:** The Slack webhook URL is stored as plain text. If your DB is compromised, the webhook URL is exposed. Consider encrypting it at rest.
- **Email unsubscribe:** No one-click unsubscribe link in notification emails yet. Required for CAN-SPAM/GDPR compliance before sending to non-owners.
- **Privacy policy & Terms:** Placeholder links exist in the UI. These pages (`/privacy`, `/terms`) need real content before launch.
- **GDPR/data deletion:** No account deletion flow in v1. Add a "Delete my account" option in Settings.
- **Password/token in notes:** Add server-side warning or strip-detection if users try to store credentials in the notes field.
