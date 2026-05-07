# Assumptions

This file documents decisions made during the initial build run where the PRD or
build notes were ambiguous or left open. Review before shipping.

## Spec source

The Thursday PRD file (`thursday-deep-dive-2026-05-02.md`) was stored in a local Downloads
folder not mounted to the build workspace. This build was constructed from the session
transcript summary, which contained sufficient product context (core value prop, target user,
feature scope, and tech recommendations). Any divergence from the full PRD should be reconciled
manually.

## Key decisions

### Router
Used **App Router** (Next.js 14). Pages Router is not used.

### Auth
Magic-link email (via Resend SMTP) is the primary sign-in method.
Google OAuth is wired up but optional (remove the `GOOGLE_CLIENT_ID` env var to disable it).
No password-based auth — kept deliberately simple for the SMB audience.

### Database
Prisma + PostgreSQL assumed. For local development, a free-tier PostgreSQL (e.g. from
[Neon](https://neon.tech) or [Supabase](https://supabase.com)) works fine.
SQLite is **not** used even in dev — to keep schema parity with production.

### Currency
Contract values are stored as plain `Float` in USD.
No multi-currency support in v1 — assumed single currency per account.

### Reminder windows
Default windows are [90, 60, 30, 7] days. Users can customise these in Settings.
The cron job runs once daily at 08:00 UTC. If a window falls on a weekend, the
reminder fires on that day regardless (acceptable for v1).

### Notification deduplication
A `NotificationLog` unique constraint on `(contractId, channel, daysBeforeRenewal, sentAt)`
provides idempotency at the DB level. `sentAt` includes a date-floor check in the cron route
so the same alert is not sent twice in one calendar day.

### Slack webhook storage
The Slack webhook URL is stored as plain text in `NotificationPreference.slackWebhook`.
For higher-security environments, encrypt this field at rest using a KMS key.
Marked as a known limitation in README.

### No multi-tenancy / team sharing
v1 is strictly per-account. One user = one set of contracts. Team support deferred.

### No file attachments
Contract documents / PDFs are not stored. Notes field is plain text only.

### No Stripe billing in v1
Monetisation (billing, plan limits, etc.) is out of scope for this initial build.
The product is fully functional as-is; add Stripe when ready to charge.

### Cron job scheduling
`vercel.json` schedules the cron at `0 8 * * *` (08:00 UTC daily).
Vercel Free tier supports one cron job. Vercel Pro supports more.

### Testing
Only the core date-logic module (`lib/dates.ts`) has unit tests in this run.
The tests pass locally using a simple Node.js `assert` approach (see `lib/dates.test.ts`).
Vitest is configured but requires `npm install` to run the full suite.
