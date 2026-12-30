# SubTrack

Track every recurring charge, see normalized monthly spend across currencies, and catch upcoming renewals before they hit.

Built with **Next.js 16 (App Router)**, **Supabase Auth & Postgres**, **Drizzle ORM**, **Stripe**, **Resend**, and **Tailwind CSS v4** following the warm stone + acid-lime design language documented in [`DESIGN.md`](DESIGN.md).

## Features

- **Auth** — email/password, password reset/recovery, and Google OAuth via Supabase Auth (`@supabase/ssr`, cookie sessions, protected routes via Next.js 16 `proxy.ts`, open-redirect protection)
- **Subscriptions ledger** — search, filter by status/category, sort, quick-add presets, inline pause/resume, multi-currency support, notes, and Free-tier quota meter
- **Overview dashboard** — monthly & yearly normalized totals, multi-currency breakdown pills, spend-by-category donut chart (Recharts), biggest expense, paused savings, and overdue/upcoming renewals
- **Stripe Pro billing** — Checkout + Customer Portal + signature-verified webhooks with `checkout.session.completed`, `customer.subscription.updated`, and `customer.subscription.deleted` handling; Free cap (5 subscriptions) enforced atomically server-side
- **Configurable renewal reminders** — daily Vercel Cron hits a constant-time-authenticated route; users pick email toggle and lead time (1–14 days); pure UTC date math; unique-index claim-then-send idempotency prevents duplicate emails
- **Data export** — formula-safe CSV export from Settings
- **Tests** — Vitest unit tests covering money math, UTC date helpers, CSV escaping, Zod validation, redirect safety, and plan limits

## Stack

| Layer     | Tech                                            |
| --------- | ----------------------------------------------- |
| Framework | Next.js 16 (App Router, Turbopack) + TypeScript |
| Styling   | Tailwind CSS v4 + `DESIGN.md` tokens            |
| Database  | Supabase Postgres + Drizzle ORM (drizzle-kit)   |
| Auth      | Supabase Auth (email, recovery, Google)         |
| Payments  | Stripe (Checkout, Portal, Webhooks)             |
| Email     | Resend + Vercel Cron                            |
| Charts    | Recharts                                        |
| Testing   | Vitest                                          |
| Deploy    | Vercel                                          |

## Local setup

### 1. Install

```bash
cd subtrack
npm install
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In **Authentication → Providers**, enable **Email** and (optionally) **Google**.
3. In **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` to Redirect URLs.

### 3. Environment

```bash
cp .env.example .env.local
```

Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `DATABASE_URL` (pooler port `6543`), `DIRECT_DATABASE_URL` (direct port `5432`), `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRO_PRICE_ID`, `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`, and `NEXT_PUBLIC_APP_URL`.

### 4. Migrate the database

```bash
npx drizzle-kit migrate
```

Creates tables, seeds categories, sets up the `handle_new_user` trigger, adds preference columns & unique/lookup indexes, and applies hardened read-only RLS policies.

### 5. Run & test

```bash
npm run dev      # local development server
npm test         # Vitest unit tests
npm run lint     # ESLint
npm run build    # production build
```

### 6. Stripe webhooks (local)

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### 7. Test reminder cron (local)

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/reminders
```

## Architecture notes

- **Server-side writes only** — all mutations run through Drizzle in Server Actions / route handlers scoped by session user ID. RLS policies restrict direct PostgREST access to `SELECT` on own rows as defense in depth.
- **Atomic plan limit** — `createSubscription` uses a transaction-scoped advisory lock (`pg_advisory_xact_lock`) so concurrent requests cannot exceed the 5-subscription Free cap.
- **Multi-currency safety** — subscriptions store their native currency; dashboard separates mixed currencies instead of summing raw amounts.
- **UTC calendar math** — renewal dates (`YYYY-MM-DD`) avoid local-timezone drift across servers and browsers.
- **Idempotent reminders** — `reminder_log` enforces a unique index on `(subscription_id, renewal_date)` and claims before calling Resend.
