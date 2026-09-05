# LAIMAS Website

Bilingual (LV/EN) website for the LAIMAS family support center, built on
Payload CMS mounted inside a Next.js app. Content (Home, Services, About,
Contact copy, pricing, and site settings) is authored in the Payload admin
panel and rendered by localized frontend routes; visitors can also submit a
booking request from the Contact page.

## Stack

- **Next.js 16** (App Router) for the frontend
- **Payload CMS 3**, mounted in-app (not a separate service)
- **Postgres** — a local embedded Postgres for development, [Neon](https://neon.tech)
  for deployment
- **Vercel Blob** for media storage
- **Resend** for booking notification emails
- **Tailwind CSS v4** for styling
- **Vitest** (unit/integration) and **Playwright** (e2e) for tests

## Local development

1. `npm install`
2. Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` — for local dev, use
     `postgresql://postgres:postgres@127.0.0.1:5432/laimas` (matches the
     embedded Postgres started in the next step)
   - `PAYLOAD_SECRET` — generate with
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `BLOB_READ_WRITE_TOKEN` — a Vercel Blob read/write token (only needed
     for media uploads; the site runs without it for most local work)
   - `RESEND_API_KEY` and `BOOKING_NOTIFICATION_EMAIL` — needed for the
     booking form to send a real staff notification email. Booking
     submissions always succeed regardless of these being set — if the
     notification send fails (missing/invalid key, misconfigured
     recipient), the error is caught and logged via Payload's logger, not
     silently lost, but no email content is printed anywhere. Note: the
     `from` address (`bookings@laimas.lv`, hardcoded in
     `src/lib/resend.ts`) must belong to a domain verified in Resend
     before real deployment, or messages won't deliver even with a valid
     API key.
3. Start local Postgres in its own terminal (leave it running, `Ctrl+C` to
   stop):
   ```bash
   node scripts/local-db.mjs
   ```
   This starts an embedded Postgres instance on port 5432 and creates the
   `laimas` database. Data persists between runs in `./.pgdata`.
4. Seed sample LV/EN content (site settings, Home/Services/About/Contact
   pages, pricing items):
   ```bash
   npm run seed
   ```
5. Start the dev server:
   ```bash
   npm run dev
   ```
   - `http://localhost:3000` redirects to `http://localhost:3000/lv`
     (the default locale — `/en` is the other supported locale)
   - `http://localhost:3000/admin` — Payload admin panel; create your
     first admin user on first visit

### Routes

| Path | Page |
| --- | --- |
| `/{locale}` | Home — a single scrolling page: hero, `#specialisti` services grid, about/philosophy section, `#kontakti` contact + booking form |
| `/{locale}/psihologi` | Psychologists (detail page) |
| `/{locale}/smilsu-terapija` | Sand Therapy (detail page) |
| `/{locale}/montesori-skolina` | Montessori Nursery (detail page) |
| `/{locale}/specialais-pedagogs` | Special Educator (detail page) |
| `/{locale}/cenas` | Pricing |

`{locale}` is `lv` or `en`.

## Testing

- `npm run typecheck` — `tsc --noEmit` (TypeScript strict mode)
- `npm run lint` — ESLint
- `npm run test:unit` — Vitest unit tests (component rendering, the Resend
  helper)
- `npm run test:int` — the above plus Payload local-API integration tests
  (requires local Postgres running, per step 3 above)
- `npm run test:e2e` — Playwright smoke tests: the booking form happy
  path, admin panel navigation, and the localized home page (requires a
  running dev server — `npm run dev` — and seeded data; Playwright will
  reuse an already-running server on port 3000 or start one itself)
- `npm run test` — `test:int` followed by `test:e2e`

## Deployment

Deploy to Vercel. Set the same environment variables from `.env.example`
in the Vercel project settings (Production and Preview), using:

- A **Neon** Postgres connection string for `DATABASE_URL` (the
  Vercel-Neon integration can provision this automatically)
- A **Vercel Blob** store token for `BLOB_READ_WRITE_TOKEN`
- A **Resend** API key for `RESEND_API_KEY`, and the staff inbox address
  for `BOOKING_NOTIFICATION_EMAIL`

After the first deploy, run `npm run seed` against the production
database (or recreate content manually in `/admin`) and create an admin
user via `/admin`.

**Warning:** only run `npm run seed` once — re-running it will duplicate
services and pricing items, since it does not check for existing records
before creating new ones.

## Scope notes

This is a small brochure-style site with a booking form — there is
intentionally no blog, no payment processing, no appointment calendar,
and no staff/specialist collection.
