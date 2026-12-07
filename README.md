# LAIMAS Website

Website and CMS for **LAIMAS**, a family support centre in Riga, Latvia
([www.laimas.lv](https://www.laimas.lv)). It covers psychologists, sand play
therapy, a Montessori nursery, a special educator and speech therapists, with
specialist profiles, pricing, a photo gallery, and a booking request form.

One Next.js app serves both the public site and the Payload CMS admin. There
is no separate backend service.

**Languages:** content is localized in the CMS (`lv` and `en`, with `lv` as
default and fallback). On the frontend only **Latvian** is currently routable:
`src/i18n/locales.ts` lists only `lv`. English content and
`src/i18n/messages/en.json` are kept, so re-enabling English means adding it
back there.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack), React 19 |
| CMS | Payload CMS 3.94 (`@payloadcms/next`, Lexical rich text), running inside the Next.js app |
| Database | Postgres via `@payloadcms/db-postgres`. Production uses Supabase Postgres; local dev uses an embedded Postgres (`scripts/local-db.mjs`) |
| Media storage | Vercel Blob (`@payloadcms/storage-vercel-blob`) when `BLOB_READ_WRITE_TOKEN` is set, otherwise local disk (`/media`) |
| Email | Resend, for booking notification emails |
| Styling | Tailwind CSS v4, fonts loaded with `next/font/google` |
| Analytics | `@vercel/analytics` |
| Testing | Vitest (unit and integration), Playwright (e2e), Lighthouse via `playwright-lighthouse` |
| Hosting | Vercel |

The package manager is **npm** (`package-lock.json`). The `engines.pnpm` and
`pnpm` fields in `package.json` come from the Payload template and are not
used.

## Project structure

```
src/
  app/
    (frontend)/[locale]/    Public pages (see Routes)
    (payload)/              Payload admin (/admin) and API (/api/*). Mostly generated, don't hand-edit
    sitemap.ts, robots.ts, opengraph-image.tsx, icons
  collections/              Users, Media, Services, PricingItems, Bookings, Specialists
  globals/                  SiteSettings, HomePage, AboutPage, ServicesPage, ContactPage,
                            PricingPage, SpecialistsPage, GalleryPage
  components/               UI components (Nav, Footer, BookingForm, GalleryStrip, ...)
  i18n/                     Locale list and UI message files (lv.json, en.json)
  lib/                      Payload client, Resend helper, SEO/site URL helpers
  migrations/               Payload database migrations
  proxy.ts                  Locale rewriting/redirects (Next 16 "proxy", formerly middleware)
  payload.config.ts         Payload configuration
scripts/                    Local DB, seed, migrate, backup/restore scripts
tests/                      unit/, int/, e2e/, lighthouse/, helpers/
docs/ARCHITECTURE.md        Architecture notes and known issues
```

`Dockerfile` and `docker-compose.yml` are unused leftovers from the Payload
blank template (the compose file uses MongoDB). Don't use them to run this
project.

### Routes

Public URLs have **no locale prefix**. `src/proxy.ts` rewrites every
page path to the `lv` route tree internally, and sends `/lv/...` and
`/en/...` to the bare path with a 308 redirect. `/admin` and `/api` are left
alone.

| Path | Page |
| --- | --- |
| `/` | Home: one scrolling page with hero, services, about/philosophy, and a `#kontakti` contact + booking form section |
| `/specialisti` | Specialists list |
| `/psihologi` | Psychologists (service detail) |
| `/smilsu-terapija` | Sand play therapy (service detail) |
| `/montesori-skolina` | Montessori nursery (service detail) |
| `/specialais-pedagogs` | Special educator (service detail) |
| `/logopedi` | Speech therapists (service detail) |
| `/cenas` | Pricing |
| `/galerija` | Gallery |
| `/admin` | Payload admin panel |

The service detail pages find their `Services` document by its `icon` value
(`psychology`, `sand`, `montessori`, `special-ed`, `speech-therapy`). If no
service has that icon, the page returns 404.

On production, requests to the `laimasnew.vercel.app` host are permanently
redirected to `https://www.laimas.lv` (`next.config.ts`).

## Local setup

Requirements: Node.js (see `engines` in `package.json`) and npm.

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create `.env`** from the template and fill it in:
   ```bash
   cp .env.example .env
   ```
   - `DATABASE_URL`: for local dev, use the embedded Postgres URL given in
     `.env.example`.
   - `PAYLOAD_SECRET`: any long random string. `.env.example` shows a
     one-line `node` command that generates one.
   - `BLOB_READ_WRITE_TOKEN`: leave empty locally. Uploads then go to the
     local `/media` folder.
   - `RESEND_API_KEY`, `BOOKING_NOTIFICATION_EMAIL`: optional locally.
     Without them, booking submissions are still saved and the email error
     is logged.
   - `NEXT_PUBLIC_SITE_URL`: optional. Defaults to `https://www.laimas.lv`
     (`src/lib/site.ts`).

3. **Start the local database** in a separate terminal and keep it running:
   ```bash
   node scripts/local-db.mjs
   ```
   This starts an embedded Postgres 18 on port 5432 with UTF-8 encoding
   (needed for Latvian characters) and creates the `laimas` database. Data
   is stored in `./.pgdata` (gitignored). Stop it with `Ctrl+C`.

4. **Seed content** (only once, into an empty database):
   ```bash
   npm run seed
   ```
   This creates services, pricing items and all globals, in LV and EN.
   Specialists are not seeded (they are real people's personal data, kept only
   in the database); add them in `/admin`. The script doesn't check for
   existing records, so running it again creates duplicate services and
   pricing items. The seed doesn't include a
   speech-therapy service, so `/logopedi` returns 404 until you add one in
   the admin.

5. **Start the dev server**
   ```bash
   npm run dev
   ```
   - Site: http://localhost:3000
   - Admin: http://localhost:3000/admin. Create the first admin user on
     your first visit.

In dev, Payload pushes the schema to the local database automatically (see
[Database migrations](#database-migrations)).

## npm scripts

| Script | What it does |
| --- | --- |
| `dev` | Start the Next.js dev server |
| `devsafe` | Delete `.next`, then start the dev server (uses `rm -rf`, so it needs a POSIX shell) |
| `build` | Production build. The `prebuild` hook runs `scripts/migrate-if-configured.mjs` first |
| `start` | Serve the production build |
| `seed` | Seed sample LV/EN content (`scripts/seed.ts`) |
| `lint` | ESLint |
| `typecheck` | `tsc --noEmit` |
| `test:unit` | Vitest unit tests (`tests/unit`) |
| `test:int` | Vitest unit and integration tests (`tests/unit` and `tests/int`) |
| `test:e2e` | Playwright e2e tests (`tests/e2e`) |
| `test:lighthouse` | Lighthouse audits on a production build |
| `test` | `test:int`, then `test:e2e` |
| `payload` | Payload CLI, e.g. `npm run payload -- migrate:create <name>` |
| `generate:types` | Regenerate `src/payload-types.ts` |
| `generate:importmap` | Regenerate the admin import map (`src/app/(payload)/admin/importMap.js`) |

## Testing

- **Unit** (`npm run test:unit`): Vitest with jsdom and Testing Library.
  Covers component rendering (booking form, pricing table, specialist card,
  layout and footer), link and locale helpers, page metadata, and the Resend
  helper.
- **Integration** (`npm run test:int`): also runs `tests/int`, which uses
  Payload's local API. Needs a running database (`node scripts/local-db.mjs`)
  and a `.env`.
- **E2E** (`npm run test:e2e`): Playwright (Chromium) covers the admin
  panel, the booking form and frontend smoke tests, including the locale
  redirects. It reuses a server already running on port 3000, or starts
  `npm run dev` itself. Needs the local database and seeded content.
- **Lighthouse** (`npm run test:lighthouse`): has its own config,
  `playwright-lighthouse.config.ts`. It runs `npm run build && npm run start`
  (or reuses a server on port 3000) and audits `/`, `/specialisti` and
  `/cenas`. Minimum scores: performance 40, accessibility 90,
  best-practices 80, SEO 80.

Playwright HTML reports are written to `playwright-report/`.

## Using the CMS

Sign in at `/admin`. Every content field can have a Latvian and an English
value. Switch between them with the locale selector in the admin.

- **Globals** hold the page copy: Site Settings, Home Page, About Page,
  Services Page, Contact Page, Pricing Page, Specialists Page and Gallery
  Page. Gallery images are uploaded and reordered in the Gallery Page global.
- **Services**: one document per service. Its `icon` value decides which
  detail page it appears on (see [Routes](#routes)).
- **Specialists**: profile with photo, name, contact details and
  description. The `sections` checkboxes decide which service pages list the
  specialist.
- **Pricing Items**: rows on `/cenas`.
- **Bookings**: requests sent from the contact form. Anyone can create one,
  but only logged-in users can read, update or delete them. Each new booking
  emails `BOOKING_NOTIFICATION_EMAIL` through Resend. The sender address is
  hardcoded in `src/lib/resend.ts` and must be on a domain verified in
  Resend.
- **Media**: uploaded images. Payload generates resized variants.

## Database migrations

- **Local dev:** Payload's push mode syncs the schema to the database when
  the app starts. You don't need migration files to work locally.
- **Production:** push mode is off. Before every build, `npm run build`
  runs `scripts/migrate-if-configured.mjs`, which applies pending migrations
  from `src/migrations/` with `payload migrate`. The script does nothing
  unless both `VERCEL` and `DATABASE_URL` are set, so local builds and
  deployments without a database URL skip it. Before migrating, it deletes
  the `batch = -1` row that push mode leaves in `payload_migrations`.
  Otherwise `payload migrate` waits for an interactive confirmation that
  never comes in a Vercel build.
- **Changing the schema:** if you add or change collection or global
  fields, create a migration, review the generated SQL and commit it with
  the change:
  ```bash
  npm run payload -- migrate:create <name>
  ```
  If you skip this, production fails at runtime with missing table or
  column errors.
- **Admin import map:** after you add a plugin that adds admin components,
  run `npm run generate:importmap`. With Vercel Blob, this means running it
  with `BLOB_READ_WRITE_TOKEN` set. Then check `/admin` in a production
  build.
- `scripts/push-schema.mjs` is a one-off helper that starts Payload against
  whatever `DATABASE_URL` is set, which pushes the current schema to that
  database. It imports the TypeScript config, so run it with `tsx`.

## Deployment

The site is hosted on **Vercel**, with Supabase Postgres as the production
database. Set these environment variables in the Vercel project (names only,
never commit values):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string |
| `DATABASE_CA_CERT` | PEM contents of the database's CA certificate. Enables verified TLS for Supabase's certificate chain. Leave unset for databases that don't need it (e.g. local) |
| `PAYLOAD_SECRET` | Secret used to sign Payload auth tokens |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token for media uploads. It must not be empty: without it, uploads fall back to local disk, which fails on Vercel |
| `RESEND_API_KEY` | Resend API key |
| `BOOKING_NOTIFICATION_EMAIL` | Staff inbox that receives booking notifications |
| `NEXT_PUBLIC_SITE_URL` | Optional. Canonical site URL for the sitemap, robots and metadata. Defaults to `https://www.laimas.lv` |

Each production build applies pending migrations automatically (see above).
On a brand-new database, run `npm run seed` once or enter the content in
`/admin`, then create an admin user at `/admin`.

## Backup and restore

`scripts/backup-db.mjs` and `scripts/restore-db.mjs` copy **data only**. The
schema comes from `src/migrations/`.

```bash
# Back up: writes one JSON file per table in the public schema, plus _manifest.json
BACKUP_DATABASE_URL=<connection string> node scripts/backup-db.mjs backups/<name>

# Restore: truncates every table in the manifest, reloads the rows, and resets id sequences
RESTORE_DATABASE_URL=<connection string> node scripts/restore-db.mjs backups/<name>
```

**Restore deletes the existing data in the target tables.** The target
database must already have the schema, for example from migrations or
`push-schema.mjs`. `backups/` is gitignored because dumps contain personal
data and password hashes. Media files in Vercel Blob are not included in
these backups.

## More documentation

- `docs/ARCHITECTURE.md`: architecture, data flow, and known issues
- `docs/superpowers/specs/`: original design spec
- `AGENTS.md`: notes for coding agents about this Next.js version

## License

Copyright (c) 2026 Atbalsta un attīstības centrs ģimenēm "LAIMAS". All rights reserved.
No use, copying, modification or distribution without prior written permission — see [LICENSE](LICENSE).
