# LAIMAS Website — Design Spec

Date: 2026-09-05
Status: Approved by user, ready for implementation planning

## Summary

Build the public website and content-editing backend for "LAIMAS" — a
family support center in Riga, Latvia. The visual design already
exists as a static Tailwind mockup (see Sources below). This project
turns that mockup into a real, CMS-editable, bilingual (LV/EN) site.

## Sources

- `sources/stitch_modern_website_redesign/baltic_calm_family_vitality/DESIGN.md`
  — design tokens (colors, type scale, spacing, shape) and brand
  narrative. Authoritative for visual styling.
- `sources/stitch_modern_website_redesign/laimas_imenes_atbalsta_centrs_modern_desktop/code.html`
  — the fullest static HTML mockup. Authoritative for section content,
  copy tone, and layout structure. Sections: top utility bar, sticky
  nav, hero, services grid (6 cards), cultural/philosophy section
  (Laimas zīme / Laimas slotiņa), contact + booking form, footer.
- `sources/stitch_modern_website_redesign/laimas_house_logo/code.html`
  — logo mark reference.

## Stack

- **Frontend + backend:** Single Next.js 15 (App Router) app, deployed
  on Vercel.
- **CMS:** Payload CMS 3.x, mounted inside the same Next.js app via
  Payload's official Next.js integration (adds `/admin` UI and
  `/api/*` REST routes into the app — no separate backend service or
  deployment).
- **Database:** Postgres via Payload's Postgres adapter, hosted on
  Neon (via Vercel's Neon integration). Local development runs against
  a Neon dev branch rather than a local Postgres install, to avoid
  environment drift.
- **Media storage:** Vercel Blob via `@payloadcms/storage-vercel-blob`,
  wired to Payload's Media collection. (Vercel's serverless filesystem
  is ephemeral, so uploads cannot live on local disk in production.)
- **Email:** Resend, triggered from a Payload `afterChange` hook on
  the Bookings collection.
- **Auth:** Payload's built-in collection auth (email + password) on
  the Users collection — this is the content-editor login at `/admin`.
  No separate auth service.
- **Localization:** Full Latvian + English from launch, via Payload
  field localization (`localized: true`) paired with a Next.js
  `[locale]` App Router segment (locale-prefixed routes: `/lv/...`,
  `/en/...`).

## Content Model

### Collections

- **Services** — the 6 service/program cards (e.g. "Smilšu spēles
  terapija", "Montesorī skoliņa"). Fields: icon (select or SVG
  reference), title (localized), description (localized), format/age
  tags (e.g. "Individuālas sesijas", "45-60 min" — localized text),
  display order. Rendered on the Services page.
- **PricingItems** — structured price list entries. Fields: label
  (localized), price, unit (e.g. "/ session" — localized), optional
  relation to a Service, display order.
- **Bookings** — inquiry submissions from the contact/booking form.
  Fields: name, phone, email, service interest (relation to Services),
  message, submitted date. Not localized — this is transactional data,
  not editorial content. Viewable/manageable by editors in `/admin`.
- **Users** — Payload's built-in auth collection, used for
  content-editor logins.
- **Media** — Payload's upload collection, backed by Vercel Blob.

### Globals (singletons)

- **SiteSettings** — logo, phone, email, address, hours, social
  links, and the 4 nav-link labels (localized text; the link targets
  themselves are fixed in code since there are only ever 4 pages).
- **HomePage** — hero heading, hero body copy, stat highlights
  (localized).
- **AboutPage** — "Par mums" intro copy, plus the Laimas symbols
  section as a repeatable array field (each entry: symbol name,
  subtitle, description — localized). This array lives on AboutPage
  rather than as its own collection because the philosophy section is
  small, fixed in practice, and belongs to that one page.
- **ServicesPage** — page intro heading/copy above the Services grid.
- **ContactPage** — page intro heading/copy above the pricing table
  and booking form, plus the pricing-policy teaser text.

## Pages & Routing

Four pages, all locale-prefixed under `/[locale]`:

- `/[locale]` — Home
- `/[locale]/par-mums` — About (incl. philosophy/symbols section)
- `/[locale]/pakalpojumi` — Services (grid of Service cards)
- `/[locale]/cenas-kontakti` — Pricing table + booking form

Route segments (`par-mums`, `pakalpojumi`, `cenas-kontakti`) stay the
same string across both locales — only the `/lv` vs `/en` prefix
changes. This avoids maintaining per-locale slugs; content itself is
still fully translated via Payload localization.

Nav links and footer content are sourced from `SiteSettings`. The set
of nav links is fixed at 4 entries defined in code (not a dynamic menu
builder), since the page set itself is fixed.

## Booking Form Flow

1. A React form component (name, phone, email, service dropdown
   populated from the Services collection, message) posts to Payload's
   REST endpoint `POST /api/bookings`.
2. On successful create, a Payload `afterChange` hook on Bookings
   sends a notification email via Resend to a staff address (read from
   an env var), containing the submitted details.
3. No CAPTCHA/spam protection at launch. If spam becomes a problem
   post-launch, add a honeypot field as a follow-up — not built now.
4. Editors view and manage all submissions in `/admin` under Bookings.

## Media, Deployment & Config

- Images (logo, hero visuals, any content photos) go through Payload's
  Media collection, stored in Vercel Blob.
- Environment variables: `DATABASE_URI`, `PAYLOAD_SECRET`,
  `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`, and a staff notification
  email address. Set in Vercel project settings for production/preview;
  a `.env.example` is committed for local dev.
- Local development points at a Neon Postgres dev branch (not a local
  Postgres install).

## Testing Approach

- **Baseline:** TypeScript strict mode + ESLint across the app —
  catches most issues in CMS-driven pages and Payload config.
- **Vitest unit test:** the Bookings `afterChange` hook, with Resend
  mocked, verifying the email payload/trigger logic without hitting
  the real API.
- **Playwright smoke test:** one happy-path test for the booking form
  (fill it out, submit, see success state).
- Explicitly **not** building broad end-to-end coverage of every
  marketing page — low value for static/CMS content relative to cost,
  per YAGNI.

## Explicitly Out of Scope

- Blog/news section
- Online payment processing
- Real-time appointment calendar / slot booking
- Individual specialist/staff profile pages or a staff collection (the
  mockup only has service/program cards, not people — confirmed with
  user)
- A general block-based page builder (pages use fixed templates with
  editable fields, not arbitrary reorderable content blocks)
- CAPTCHA/spam protection on the booking form (deferred, not blocking)
- Translated URL slugs (locale prefix only; slug strings are shared
  across locales)
