# LAIMAS Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a bilingual (LV/EN), CMS-editable website for the LAIMAS family support center: Next.js frontend + embedded Payload CMS backend, deployable to Vercel.

**Architecture:** One Next.js 15 (App Router) app with Payload CMS 3.x mounted inside it via `@payloadcms/next`. Content lives in Payload collections/globals backed by Postgres (Neon). Media uploads go to Vercel Blob. Booking-form submissions trigger a Resend email via a Payload hook. Four locale-prefixed pages (`/lv`, `/en` + 3 sub-pages) render CMS content through a hand-rolled locale-routing layer (no next-intl dependency — see Task 13).

**Tech Stack:** Next.js 15, React 19, TypeScript 5, Payload 3.x (`payload`, `@payloadcms/next`, `@payloadcms/db-postgres`, `@payloadcms/storage-vercel-blob`, `@payloadcms/richtext-lexical`), Neon Postgres, Vercel Blob, Resend, Tailwind CSS 3, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-09-05-laimas-website-design.md`

## Global Constraints

- Payload CMS 3.x mounted inside the Next.js app — no separate backend deployment.
- Postgres via Payload's `@payloadcms/db-postgres` adapter, hosted on Neon; local dev uses a Neon dev branch, not local Postgres.
- Media via Vercel Blob (`@payloadcms/storage-vercel-blob`), not local disk.
- Full LV + EN localization via Payload's `localized: true` fields, routes prefixed `/lv` and `/en`; route segment strings (`par-mums`, `pakalpojumi`, `cenas-kontakti`) are identical across locales.
- No blog, no payments, no appointment calendar, no staff/specialist collection, no block-based page builder, no CAPTCHA, no translated URL slugs (all confirmed out of scope in the spec).
- Testing budget is deliberately narrow: TypeScript strict + ESLint baseline, one Vitest unit test (Bookings notification, Resend mocked), one Playwright smoke test (booking form happy path). Do not add broader test coverage.
- Design tokens: DESIGN.md is authoritative for visual styling (colors, type scale, spacing, shape); the mockup HTML is authoritative for copy/section structure. Where they conflict (DESIGN.md specifies `EB Garamond` for headings; the mockup HTML actually loads `Cormorant Garamond`), DESIGN.md wins per the spec's own precedence rule — use EB Garamond. This is called out explicitly in Task 12.

---

## Task 1: Scaffold the Next.js + Payload project

**Files:**
- Create: entire project scaffold (via CLI) at repo root — `package.json`, `next.config.ts`, `tsconfig.json`, `src/payload.config.ts`, `src/app/(payload)/**`, `src/collections/Users.ts`, `src/collections/Media.ts`

**Interfaces:**
- Produces: a running Next.js dev server with Payload admin at `/admin`, a `payload` CLI available via `npx payload`, a `src/payload.config.ts` default export (`buildConfig(...)`) that later tasks import and extend.

- [ ] **Step 1: Run the Payload scaffolding CLI**

From `C:\Development\laimasnew`:

```bash
npx create-payload-app@latest . --db postgres --template blank
```

If prompted interactively for project name, use `laimas-website`. If the `--db` or `--template` flags are rejected by the installed CLI version, run `npx create-payload-app@latest --help` to see current flag names and adjust.

- [ ] **Step 2: Verify the generated structure matches expectations**

Confirm these exist (paths may vary slightly by CLI version — adjust later tasks' paths to match reality if so):
- `src/payload.config.ts`
- `src/collections/Users.ts`, `src/collections/Media.ts`
- `src/app/(payload)/admin/[[...segments]]/page.tsx`
- `src/app/(payload)/api/[...slug]/route.ts`
- `next.config.ts` wrapped with `withPayload`

- [ ] **Step 3: Install dependencies**

```bash
npm install
```

- [ ] **Step 4: Set a temporary local DATABASE_URI and PAYLOAD_SECRET so the dev server can boot**

Create `.env` (not committed) with placeholder values for now — Task 2 replaces these with real Neon values:

```
DATABASE_URI=postgresql://localhost:5432/laimas_temp
PAYLOAD_SECRET=temp-secret-change-me
```

- [ ] **Step 5: Confirm the dev server starts**

```bash
npm run dev
```

Expected: server starts on `http://localhost:3000` without throwing on config load (it's fine if DB connection itself fails at this point since `DATABASE_URI` is a placeholder — Task 2 fixes that). If the process crashes on config parse errors, fix those before proceeding.

- [ ] **Step 6: Commit the scaffold**

```bash
git add -A
git commit -m "Scaffold Next.js + Payload project"
```

---

## Task 2: Wire up real environment variables

**Files:**
- Create: `.env.example`
- Modify: `.env` (local only, not committed — confirm `.gitignore` excludes it)

**Interfaces:**
- Consumes: nothing from prior tasks.
- Produces: `DATABASE_URI`, `PAYLOAD_SECRET`, `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`, `BOOKING_NOTIFICATION_EMAIL` env vars that all later tasks read via `process.env`.

- [ ] **Step 1: Confirm `.env` is gitignored**

Check `.gitignore` includes `.env` (the scaffold CLI adds this by default). If not, add it.

- [ ] **Step 2: Write `.env.example`**

```
# Postgres connection string (Neon dev branch for local dev)
DATABASE_URI=postgresql://user:password@host/dbname?sslmode=require

# Long random string used to sign Payload's auth tokens
PAYLOAD_SECRET=

# Vercel Blob read/write token (from Vercel project's Blob store settings)
BLOB_READ_WRITE_TOKEN=

# Resend API key
RESEND_API_KEY=

# Staff inbox that receives booking notifications
BOOKING_NOTIFICATION_EMAIL=info@laimas.lv
```

- [ ] **Step 3: Ask the user for real Neon + Vercel Blob + Resend credentials**

This step requires action outside the codebase: the user needs to (a) create a Neon project/branch and get its connection string, (b) create a Vercel Blob store and get its read/write token, (c) create a Resend API key. Populate the local `.env` with real values once obtained. Generate `PAYLOAD_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

- [ ] **Step 4: Verify the dev server connects to the real database**

```bash
npm run dev
```

Expected: no database connection errors in the console; visiting `http://localhost:3000/admin` shows Payload's "create first user" screen.

- [ ] **Step 5: Commit**

```bash
git add .env.example
git commit -m "Add .env.example for required environment variables"
```

---

## Task 3: Enable LV/EN localization

**Files:**
- Modify: `src/payload.config.ts`

**Interfaces:**
- Produces: `localization: { locales: ['lv', 'en'], defaultLocale: 'lv' }` config that every later collection/global field with `localized: true` depends on.

- [ ] **Step 1: Add localization config to `buildConfig`**

In `src/payload.config.ts`, inside the `buildConfig({...})` call, add:

```ts
localization: {
  locales: ['lv', 'en'],
  defaultLocale: 'lv',
  fallback: true,
},
```

- [ ] **Step 2: Restart dev server and verify**

```bash
npm run dev
```

Log into `/admin`, open the Users collection (or any collection), and confirm a locale switcher appears in the top-right of the admin document view, offering "Latviešu" / "English" (Payload labels locales by their ISO code unless configured otherwise — either is fine).

- [ ] **Step 3: Commit**

```bash
git add src/payload.config.ts
git commit -m "Enable LV/EN localization"
```

---

## Task 4: Media collection + Vercel Blob storage

**Files:**
- Modify: `src/collections/Media.ts` (adjust alt-text field to be localized)
- Modify: `src/payload.config.ts` (register the storage plugin)
- Modify: `package.json` (add `@payloadcms/storage-vercel-blob`)

**Interfaces:**
- Consumes: `BLOB_READ_WRITE_TOKEN` env var (Task 2).
- Produces: a `media` collection whose uploads are stored in Vercel Blob; other collections reference it via `{ type: 'upload', relationTo: 'media' }` fields.

- [ ] **Step 1: Install the plugin**

```bash
npm install @payloadcms/storage-vercel-blob
```

- [ ] **Step 2: Ensure Media collection has a localized alt field**

`src/collections/Media.ts` should look like:

```ts
import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  upload: true,
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
      required: true,
    },
  ],
}
```

- [ ] **Step 3: Register the storage plugin in `payload.config.ts`**

```ts
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'

// inside buildConfig({...}):
plugins: [
  vercelBlobStorage({
    collections: {
      media: true,
    },
    token: process.env.BLOB_READ_WRITE_TOKEN,
  }),
],
```

- [ ] **Step 4: Verify an upload works**

```bash
npm run dev
```

In `/admin`, go to the Media collection, upload a test image (e.g. `sources/stitch_modern_website_redesign/laimas_house_logo/screen.png`), save, and confirm the resulting file URL points to a `vercel-storage.com` (or configured Blob) domain rather than a local path.

- [ ] **Step 5: Commit**

```bash
git add src/collections/Media.ts src/payload.config.ts package.json package-lock.json
git commit -m "Store media uploads in Vercel Blob"
```

---

## Task 5: Services collection

**Files:**
- Create: `src/collections/Services.ts`
- Modify: `src/payload.config.ts` (register collection)

**Interfaces:**
- Produces: a `services` collection with fields `title` (localized text), `description` (localized textarea), `formatLabel` (localized text, e.g. "Individuālas sesijas"), `durationLabel` (localized text, e.g. "45-60 min"), `icon` (select), `order` (number), `image` (optional upload relation to Media). Later tasks (Bookings relationship, seed script, Services page) read `title`, `description`, `formatLabel`, `durationLabel`, `order`.

- [ ] **Step 1: Write the collection config**

```ts
// src/collections/Services.ts
import type { CollectionConfig } from 'payload'

export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'order'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      required: true,
    },
    {
      name: 'formatLabel',
      type: 'text',
      localized: true,
      admin: { description: 'e.g. "Individuālas sesijas" / "Individual sessions"' },
    },
    {
      name: 'durationLabel',
      type: 'text',
      localized: true,
      admin: { description: 'e.g. "45-60 min"' },
    },
    {
      name: 'icon',
      type: 'select',
      required: true,
      options: [
        { label: 'Sand therapy', value: 'sand' },
        { label: 'Montessori', value: 'montessori' },
        { label: 'Psychology', value: 'psychology' },
        { label: 'Special education', value: 'special-ed' },
        { label: 'Parent groups', value: 'parent-groups' },
        { label: 'Consultation', value: 'consultation' },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 0,
    },
  ],
  defaultSort: 'order',
}
```

- [ ] **Step 2: Register it in `payload.config.ts`**

```ts
import { Services } from './collections/Services'

// inside buildConfig({...}) collections array, alongside Users, Media:
collections: [Users, Media, Services],
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

In `/admin`, confirm a "Services" nav item appears and you can create an entry with all fields, switching the locale selector to confirm `title`/`description`/`formatLabel`/`durationLabel` are independently editable per locale.

- [ ] **Step 4: Commit**

```bash
git add src/collections/Services.ts src/payload.config.ts
git commit -m "Add Services collection"
```

---

## Task 6: PricingItems collection

**Files:**
- Create: `src/collections/PricingItems.ts`
- Modify: `src/payload.config.ts`

**Interfaces:**
- Produces: a `pricing-items` collection with `label` (localized text), `price` (number), `unitLabel` (localized text, e.g. "/ sesija"), `service` (optional relationship to `services`), `order` (number).

- [ ] **Step 1: Write the collection config**

```ts
// src/collections/PricingItems.ts
import type { CollectionConfig } from 'payload'

export const PricingItems: CollectionConfig = {
  slug: 'pricing-items',
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'price', 'order'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'label',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'price',
      type: 'number',
      required: true,
    },
    {
      name: 'unitLabel',
      type: 'text',
      localized: true,
      admin: { description: 'e.g. "/ sesija" or "/ session"' },
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      required: false,
    },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 0,
    },
  ],
  defaultSort: 'order',
}
```

- [ ] **Step 2: Register it in `payload.config.ts`**

```ts
import { PricingItems } from './collections/PricingItems'

collections: [Users, Media, Services, PricingItems],
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

Create a test pricing item in `/admin`, linking it to a Service created in Task 5.

- [ ] **Step 4: Commit**

```bash
git add src/collections/PricingItems.ts src/payload.config.ts
git commit -m "Add PricingItems collection"
```

---

## Task 7: Bookings collection (fields only)

**Files:**
- Create: `src/collections/Bookings.ts`
- Modify: `src/payload.config.ts`

**Interfaces:**
- Produces: a `bookings` collection, publicly creatable (for the site's form) but only readable/updatable by authenticated editors. Fields: `name`, `phone`, `email` (all text/email, required), `service` (relationship to `services`, optional), `message` (textarea, optional). No `hooks` yet — Task 9 adds the `afterChange` hook once Task 8 builds the email helper.

- [ ] **Step 1: Write the collection config**

```ts
// src/collections/Bookings.ts
import type { CollectionConfig } from 'payload'

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'service', 'createdAt'],
  },
  access: {
    create: () => true,
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      required: false,
    },
    {
      name: 'message',
      type: 'textarea',
      required: false,
    },
  ],
}
```

Note: `name`/`phone`/`email`/`message` are deliberately **not** `localized` — this is transactional inquiry data, not editorial content, per the spec.

- [ ] **Step 2: Register it in `payload.config.ts`**

```ts
import { Bookings } from './collections/Bookings'

collections: [Users, Media, Services, PricingItems, Bookings],
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

Confirm `POST http://localhost:3000/api/bookings` with a JSON body of `{ "name": "Test", "phone": "123", "email": "test@example.com" }` (e.g. via `curl` or the admin API preview) succeeds without auth, and that an unauthenticated `GET http://localhost:3000/api/bookings` is rejected.

```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","phone":"123","email":"test@example.com"}'
```

Expected: `201` response with the created document.

- [ ] **Step 4: Commit**

```bash
git add src/collections/Bookings.ts src/payload.config.ts
git commit -m "Add Bookings collection"
```

---

## Task 8: SiteSettings global

**Files:**
- Create: `src/globals/SiteSettings.ts`
- Modify: `src/payload.config.ts`

**Interfaces:**
- Produces: a `site-settings` global with `logo` (upload), `phone`, `email`, `address` (localized text), `hoursLabel` (localized text), `socialLinks` (array of `{ platform, url }`), and `navLabels` (grouped localized text fields: `home`, `about`, `services`, `contact`). Later tasks (Nav, Footer, TopUtilityBar, all page layouts) read this shape via `payload.findGlobal({ slug: 'site-settings', locale })`.

- [ ] **Step 1: Write the global config**

```ts
// src/globals/SiteSettings.ts
import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  fields: [
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'address',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'hoursLabel',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'socialLinks',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'text',
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'navLabels',
      type: 'group',
      fields: [
        { name: 'home', type: 'text', localized: true, required: true },
        { name: 'about', type: 'text', localized: true, required: true },
        { name: 'services', type: 'text', localized: true, required: true },
        { name: 'contact', type: 'text', localized: true, required: true },
      ],
    },
  ],
}
```

- [ ] **Step 2: Register it in `payload.config.ts`**

```ts
import { SiteSettings } from './globals/SiteSettings'

// inside buildConfig({...}):
globals: [SiteSettings],
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

In `/admin`, confirm a "Site Settings" item appears under Globals and all fields save correctly.

- [ ] **Step 4: Commit**

```bash
git add src/globals/SiteSettings.ts src/payload.config.ts
git commit -m "Add SiteSettings global"
```

---

## Task 9: Page content globals (Home, About, Services, Contact)

**Files:**
- Create: `src/globals/HomePage.ts`, `src/globals/AboutPage.ts`, `src/globals/ServicesPage.ts`, `src/globals/ContactPage.ts`
- Modify: `src/payload.config.ts`

**Interfaces:**
- Produces four globals (`home-page`, `about-page`, `services-page`, `contact-page`) that Tasks 16-20 read to render each page's hero/intro copy. `about-page` additionally exposes `philosophySymbols`, an array of `{ name, subtitle, description }` (all localized), read by Task 18.

- [ ] **Step 1: Write `src/globals/HomePage.ts`**

```ts
import type { GlobalConfig } from 'payload'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  fields: [
    { name: 'eyebrow', type: 'text', localized: true, required: true },
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'introText', type: 'textarea', localized: true, required: true },
    { name: 'secondaryText', type: 'textarea', localized: true },
    { name: 'primaryCtaLabel', type: 'text', localized: true, required: true },
    { name: 'secondaryCtaLabel', type: 'text', localized: true, required: true },
    {
      name: 'stats',
      type: 'array',
      minRows: 0,
      maxRows: 4,
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', localized: true, required: true },
      ],
    },
  ],
}
```

- [ ] **Step 2: Write `src/globals/AboutPage.ts`**

```ts
import type { GlobalConfig } from 'payload'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  fields: [
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'introText', type: 'textarea', localized: true, required: true },
    { name: 'philosophyEyebrow', type: 'text', localized: true, required: true },
    { name: 'philosophyQuote', type: 'text', localized: true, required: true },
    { name: 'philosophyIntro', type: 'textarea', localized: true, required: true },
    {
      name: 'philosophySymbols',
      type: 'array',
      minRows: 0,
      maxRows: 6,
      fields: [
        { name: 'name', type: 'text', localized: true, required: true },
        { name: 'subtitle', type: 'text', localized: true, required: true },
        { name: 'description', type: 'textarea', localized: true, required: true },
      ],
    },
  ],
}
```

- [ ] **Step 3: Write `src/globals/ServicesPage.ts`**

```ts
import type { GlobalConfig } from 'payload'

export const ServicesPage: GlobalConfig = {
  slug: 'services-page',
  fields: [
    { name: 'eyebrow', type: 'text', localized: true, required: true },
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'introText', type: 'textarea', localized: true, required: true },
  ],
}
```

- [ ] **Step 4: Write `src/globals/ContactPage.ts`**

```ts
import type { GlobalConfig } from 'payload'

export const ContactPage: GlobalConfig = {
  slug: 'contact-page',
  fields: [
    { name: 'eyebrow', type: 'text', localized: true, required: true },
    { name: 'heading', type: 'text', localized: true, required: true },
    { name: 'introText', type: 'textarea', localized: true, required: true },
    { name: 'pricingPolicyText', type: 'text', localized: true, required: true },
  ],
}
```

- [ ] **Step 5: Register all four in `payload.config.ts`**

```ts
import { HomePage } from './globals/HomePage'
import { AboutPage } from './globals/AboutPage'
import { ServicesPage } from './globals/ServicesPage'
import { ContactPage } from './globals/ContactPage'

globals: [SiteSettings, HomePage, AboutPage, ServicesPage, ContactPage],
```

- [ ] **Step 6: Verify**

```bash
npm run dev
```

Confirm all four appear under Globals in `/admin` and save correctly, including the `philosophySymbols` array on About Page.

- [ ] **Step 7: Commit**

```bash
git add src/globals/HomePage.ts src/globals/AboutPage.ts src/globals/ServicesPage.ts src/globals/ContactPage.ts src/payload.config.ts
git commit -m "Add page content globals"
```

---

## Task 10: Seed script with real site copy

**Files:**
- Create: `scripts/seed.ts`
- Modify: `package.json` (add `seed` script and `tsx` devDependency)

**Interfaces:**
- Consumes: every collection/global defined in Tasks 4-9.
- Produces: populated LV + EN content in the dev database, so Tasks 16-20 have real data to render against and Task 20's Playwright test has a stable fixture.

- [ ] **Step 1: Install `tsx`**

```bash
npm install -D tsx
```

- [ ] **Step 2: Write `scripts/seed.ts`**

Source copy for LV is taken verbatim from `sources/stitch_modern_website_redesign/laimas_imenes_atbalsta_centrs_modern_desktop/code.html`. EN copy is a plain-English translation of the same content (not a literal machine translation — clear, natural English conveying the same meaning).

```ts
import { getPayload } from 'payload'
import config from '../src/payload.config'

async function seed() {
  const payload = await getPayload({ config })

  // --- Services ---
  const servicesData = [
    {
      icon: 'sand',
      order: 1,
      lv: {
        title: 'Smilšu spēles terapija',
        description:
          'Dziļa neverbāla metode bērniem un pieaugušajiem, kas palīdz izteikt emocijas, pārvarēt trauksmi un atrast iekšējo līdzsvaru caur simbolisku smilšu pasaules veidošanu.',
        formatLabel: 'Individuālas sesijas',
        durationLabel: '45-60 min',
      },
      en: {
        title: 'Sand Play Therapy',
        description:
          'A deep non-verbal method for children and adults that helps express emotions, overcome anxiety, and find inner balance through symbolic sand-world building.',
        formatLabel: 'Individual sessions',
        durationLabel: '45-60 min',
      },
    },
    {
      icon: 'montessori',
      order: 2,
      lv: {
        title: 'Montesorī skoliņa',
        description:
          'Attīstošas nodarbības bērniem, balstītas uz Marijas Montesorī pedagoģiskajiem principiem. Veicina patstāvību, loģisko domāšanu, radošumu un koncentrēšanos.',
        formatLabel: 'Grupās un individuāli',
        durationLabel: 'Vecums: 1.5 - 7 gadi',
      },
      en: {
        title: 'Montessori Nursery',
        description:
          'Developmental classes for children based on Maria Montessori\'s educational principles. Builds independence, logical thinking, creativity, and focus.',
        formatLabel: 'Group and individual',
        durationLabel: 'Ages: 1.5 - 7',
      },
    },
    {
      icon: 'psychology',
      order: 3,
      lv: {
        title: 'Bērnu un ģimenes psihologi',
        description:
          'Profesionāls atbalsts krīzes situācijās, uzvedības un saskarsmes grūtību risināšanā, attiecību veidošanā starp vecākiem un bērniem, kā arī pusaudžu vecumposma izaicinājumos.',
        formatLabel: 'Konsultācijas',
        durationLabel: 'Bērniem & Vecākiem',
      },
      en: {
        title: 'Child & Family Psychologists',
        description:
          'Professional support in crisis situations, resolving behavioral and communication difficulties, building relationships between parents and children, and navigating teenage challenges.',
        formatLabel: 'Consultations',
        durationLabel: 'For children & parents',
      },
    },
    {
      icon: 'special-ed',
      order: 4,
      lv: {
        title: 'Speciālais pedagogs',
        description:
          'Palīdzība mācīšanās grūtību novēršanā, uzmanības un uztveres trenēšanā, kā arī atbalsts bērniem ar īpašām mācību vajadzībām un sagatavošanās skolai.',
        formatLabel: 'Individuāls plāns',
        durationLabel: 'Regulāras nodarbības',
      },
      en: {
        title: 'Special Education Teacher',
        description:
          'Help overcoming learning difficulties, training attention and perception, and support for children with special learning needs and school preparation.',
        formatLabel: 'Individual plan',
        durationLabel: 'Regular sessions',
      },
    },
    {
      icon: 'parent-groups',
      order: 5,
      lv: {
        title: 'Vecāku sarunu grupas & kursi',
        description:
          'Pieredzes apmaiņa un praktiski padomi par bērnu audzināšanu, robežu noteikšanu, emociju vadīšanu un mierīgas, atbalstošas mājas vides radīšanu.',
        formatLabel: 'Mazās grupas',
        durationLabel: 'Vakaros & Brīvdienās',
      },
      en: {
        title: 'Parent Discussion Groups & Courses',
        description:
          'Shared experience and practical advice on raising children, setting boundaries, managing emotions, and creating a calm, supportive home environment.',
        formatLabel: 'Small groups',
        durationLabel: 'Evenings & weekends',
      },
    },
    {
      icon: 'consultation',
      order: 6,
      lv: {
        title: 'Pieteikties pirmajai sarunai',
        description:
          'Neesat pārliecināti, kurš virziens ir piemērotākais? Sazinieties ar mūsu koordinatoru, lai kopīgi izvērtētu situāciju un piemeklētu labāko speciālistu.',
        formatLabel: 'Rakstīt mums',
        durationLabel: 'Atbildam 24h laikā',
      },
      en: {
        title: 'Book Your First Conversation',
        description:
          'Not sure which direction is right for you? Contact our coordinator so we can assess the situation together and find the best specialist for you.',
        formatLabel: 'Write to us',
        durationLabel: 'We reply within 24h',
      },
    },
  ]

  const createdServices: Record<string, string> = {}

  for (const service of servicesData) {
    const doc = await payload.create({
      collection: 'services',
      locale: 'lv',
      data: {
        title: service.lv.title,
        description: service.lv.description,
        formatLabel: service.lv.formatLabel,
        durationLabel: service.lv.durationLabel,
        icon: service.icon,
        order: service.order,
      },
    })
    await payload.update({
      collection: 'services',
      id: doc.id,
      locale: 'en',
      data: {
        title: service.en.title,
        description: service.en.description,
        formatLabel: service.en.formatLabel,
        durationLabel: service.en.durationLabel,
      },
    })
    createdServices[service.icon] = doc.id
  }

  // --- Pricing items ---
  const pricingData = [
    { icon: 'sand', priceEur: 40, lv: 'Smilšu spēles terapija', en: 'Sand play therapy', order: 1 },
    { icon: 'montessori', priceEur: 35, lv: 'Montesorī nodarbība', en: 'Montessori session', order: 2 },
    { icon: 'psychology', priceEur: 45, lv: 'Psihologa konsultācija', en: 'Psychologist consultation', order: 3 },
    { icon: 'special-ed', priceEur: 40, lv: 'Speciālā pedagoga nodarbība', en: 'Special education session', order: 4 },
  ]

  for (const item of pricingData) {
    const doc = await payload.create({
      collection: 'pricing-items',
      locale: 'lv',
      data: {
        label: item.lv,
        price: item.priceEur,
        unitLabel: '/ sesija',
        service: createdServices[item.icon],
        order: item.order,
      },
    })
    await payload.update({
      collection: 'pricing-items',
      id: doc.id,
      locale: 'en',
      data: {
        label: item.en,
        unitLabel: '/ session',
      },
    })
  }

  // --- Site settings ---
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'lv',
    data: {
      phone: '+371 29 123 456',
      email: 'info@laimas.lv',
      address: 'Rīga, Klusais centrs / ērta sabiedriskā transporta satiksme',
      hoursLabel: 'P.-Pk. 09:00 - 19:00',
      navLabels: {
        home: 'Sākums',
        about: 'Par centru',
        services: 'Pakalpojumi',
        contact: 'Cenas & Kontakti',
      },
    },
  })
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'en',
    data: {
      address: 'Riga, Quiet Center / convenient public transport access',
      hoursLabel: 'Mon-Fri 09:00 - 19:00',
      navLabels: {
        home: 'Home',
        about: 'About',
        services: 'Services',
        contact: 'Pricing & Contact',
      },
    },
  })

  // --- Home page ---
  // NOTE: `stats` is an array field with localized subfields. Payload/Postgres
  // treats each locale-scoped `updateGlobal` on an array field as
  // authoritative for that locale's rows — writing a second locale without
  // reusing the first write's row `id`s wipes the first locale's array data
  // (verified directly; this is how the admin UI itself avoids the problem,
  // by editing the same rows across a locale switch rather than recreating
  // them). Capture the LV write's returned row ids and reuse them in the EN
  // write below.
  const homePageLv = await payload.updateGlobal({
    slug: 'home-page',
    locale: 'lv',
    data: {
      eyebrow: 'Mājas lieliem un maziem',
      heading: 'Vieta, kur bērniem un ģimenēm augt dzīvespriekā un harmonijā',
      introText:
        'Mūsu „LAIMAS" lai ir kā māju nosaukums. Nu jau teju astoņu gadu laikā zem viena jumta esam sapulcējušies dažādi speciālisti, kurus vieno vēlme un zināšanas palīdzēt gan bērniem, gan viņu vecākiem.',
      secondaryText:
        'Esam centriņš ģimenēm, tātad lielam un mazam. Mazam, lai augtu gan garīgi, gan fiziski dzīvespriecīgs, lielam, lai dzīves prieks un gudrība pietiktu gan pašam, gan tiem, par kuriem esam atbildīgi.',
      primaryCtaLabel: 'Mūsu pakalpojumi',
      secondaryCtaLabel: 'Laimas zīmju nozīme',
      stats: [
        { value: '8+', label: 'Gadu pieredze un atbalsts' },
        { value: '100%', label: 'Sertificēti speciālisti' },
      ],
    },
  })
  const homeStatsEn = [
    { label: 'Years of experience and support' },
    { label: 'Certified specialists' },
  ]
  await payload.updateGlobal({
    slug: 'home-page',
    locale: 'en',
    data: {
      eyebrow: 'A home for the big and small',
      heading: 'A place for children and families to grow in joy and harmony',
      introText:
        'Let our "LAIMAS" be like the name of a home. For nearly eight years now, various specialists united by the desire and knowledge to help both children and their parents have gathered under one roof.',
      secondaryText:
        'We are a small center for families, big and small alike. For the little ones, to grow joyful in mind and body; for the grown-ups, so that life\'s joy and wisdom is enough both for themselves and those they are responsible for.',
      primaryCtaLabel: 'Our services',
      secondaryCtaLabel: 'The meaning of the Laima symbols',
      // Reuse the LV write's row ids so this update edits the same rows
      // instead of replacing them (see NOTE above).
      stats: (homePageLv.stats ?? []).map((row, i) => ({
        id: row.id,
        value: row.value,
        label: homeStatsEn[i].label,
      })),
    },
  })

  // --- About page ---
  // Same locale-array-id caveat as home-page.stats above applies to
  // philosophySymbols — capture LV's row ids and reuse them in the EN write.
  const aboutPageLv = await payload.updateGlobal({
    slug: 'about-page',
    locale: 'lv',
    data: {
      heading: 'Par centru "LAIMAS"',
      introText:
        'Esam atbalsta un attīstības centrs ģimenēm, kas apvieno dažādus speciālistus zem viena jumta, lai sniegtu cieņpilnu un profesionālu atbalstu katram bērnam un vecākam.',
      philosophyEyebrow: 'Mūsu saknes un simbolika',
      philosophyQuote: '„Laima - Liktenis. Mūžs. Sakārtots, ritmisks laiks. Laime svētība, veiksme."',
      philosophyIntro:
        'Laimas galvenā izpausme sadarbībā ar Dievu ir cilvēku mūža darināšana, likšana, vēlēšana, lemšana. Laimas ziņā ir viss, kas saistīts ar mūžu, likteni, viņa ir arī bāreņu aizbildne, dod ļaudīm padomu un rāda pareizo ceļu uz veiksmi un labklājību.',
      philosophySymbols: [
        {
          name: 'Laimas zīme',
          subtitle: 'Mūžība un ritms',
          description:
            'Simbolizē mūžību un ritmu. Likteņa klātbūtni un svētību katram dzīves posmam.',
        },
        {
          name: 'Laimas slotiņa',
          subtitle: 'Aizsardzība un jauns sākums',
          description:
            'It kā aizslauka nevēlamo un aizsargā no ļauna. Vertikālās svītras rakstā simbolizē sākumu un beigas - ir beidzies viens posms un sācies nākamais.',
        },
      ],
    },
  })
  const philosophySymbolsEn = [
    {
      name: 'Laimas zīme (The Sign of Laima)',
      subtitle: 'Eternity and rhythm',
      description: 'Symbolizes eternity and rhythm — the presence of fate and a blessing for every stage of life.',
    },
    {
      name: 'Laimas slotiņa (The Broom of Laima)',
      subtitle: 'Protection and new beginnings',
      description:
        'As if sweeping away the unwanted and guarding against harm. The vertical strokes in the pattern symbolize an ending and a beginning — one stage has closed and the next has begun.',
    },
  ]
  await payload.updateGlobal({
    slug: 'about-page',
    locale: 'en',
    data: {
      heading: 'About the "LAIMAS" Center',
      introText:
        'We are a support and development center for families, bringing together specialists from different fields under one roof to offer respectful, professional support to every child and parent.',
      philosophyEyebrow: 'Our roots and symbolism',
      philosophyQuote: '"Laima - Fate. Life. Ordered, rhythmic time. Happiness, blessing, fortune."',
      philosophyIntro:
        'Laima\'s main role, in partnership with God, is the shaping and deciding of human life. Everything connected to life and fate falls under Laima\'s care; she is also the guardian of orphans, giving people guidance toward the right path to fortune and wellbeing.',
      // Reuse the LV write's row ids so this update edits the same rows
      // instead of replacing them (see NOTE above).
      philosophySymbols: (aboutPageLv.philosophySymbols ?? []).map((row, i) => ({
        id: row.id,
        name: philosophySymbolsEn[i].name,
        subtitle: philosophySymbolsEn[i].subtitle,
        description: philosophySymbolsEn[i].description,
      })),
    },
  })

  // --- Services page ---
  await payload.updateGlobal({
    slug: 'services-page',
    locale: 'lv',
    data: {
      eyebrow: 'Zināšanas un sirsnība',
      heading: 'Mūsu speciālistu pakalpojumi un nodarbības',
      introText: 'Katram bērnam un vecākam nodrošinām individuāli pielāgotu, cieņpilnu un profesionālu pieeju.',
    },
  })
  await payload.updateGlobal({
    slug: 'services-page',
    locale: 'en',
    data: {
      eyebrow: 'Knowledge and warmth',
      heading: 'Our specialists\' services and classes',
      introText: 'We provide every child and parent with an individually tailored, respectful, and professional approach.',
    },
  })

  // --- Contact page ---
  await payload.updateGlobal({
    slug: 'contact-page',
    locale: 'lv',
    data: {
      eyebrow: 'Mēs jūs gaidām',
      heading: 'Sazinieties ar mums vai piesakiet konsultāciju',
      introText: 'Mūsu mājīgās telpas ir pielāgotas tam, lai gan bērns, gan pieaugušais justos brīvi, mierīgi un pieņemti.',
      pricingPolicyText: 'Konsultācijas un nodarbības no 35 € / sesija',
    },
  })
  await payload.updateGlobal({
    slug: 'contact-page',
    locale: 'en',
    data: {
      eyebrow: 'We look forward to meeting you',
      heading: 'Get in touch or book a consultation',
      introText: 'Our cozy space is designed so that both children and adults feel free, calm, and welcome.',
      pricingPolicyText: 'Consultations and sessions from €35 / session',
    },
  })

  console.log('Seed complete.')
  process.exit(0)
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
```

- [ ] **Step 3: Add the `seed` script to `package.json`**

```json
"scripts": {
  "seed": "tsx scripts/seed.ts"
}
```

- [ ] **Step 4: Run it against the dev database**

```bash
npm run seed
```

Expected: prints `Seed complete.` with no errors.

- [ ] **Step 5: Verify in the admin panel**

```bash
npm run dev
```

Open `/admin`, confirm 6 Services, 4 Pricing Items, and all 5 globals are populated, and that switching the locale selector shows the EN translations where they were set.

- [ ] **Step 6: Commit**

```bash
git add scripts/seed.ts package.json package-lock.json
git commit -m "Add seed script with real site copy"
```

---

## Task 11: Resend email helper (TDD)

**Files:**
- Create: `src/lib/resend.ts`
- Test: `tests/unit/resend.test.ts`
- Create: `vitest.config.ts`
- Modify: `package.json` (add `vitest`, `resend` deps and `test` script)

**Interfaces:**
- Consumes: `RESEND_API_KEY`, `BOOKING_NOTIFICATION_EMAIL` env vars.
- Produces: `sendBookingNotificationEmail(booking: BookingNotification): Promise<void>`, where `BookingNotification = { name: string; phone: string; email: string; message?: string; serviceName?: string }`. Task 12 imports this into the Bookings collection's `afterChange` hook.

- [ ] **Step 1: Install dependencies**

```bash
npm install resend
npm install -D vitest
```

- [ ] **Step 2: Write `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
  },
})
```

- [ ] **Step 3: Add the `test` script to `package.json`**

```json
"scripts": {
  "test": "vitest run"
}
```

- [ ] **Step 4: Write the failing test — `tests/unit/resend.test.ts`**

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest'

const sendMock = vi.fn().mockResolvedValue({ data: { id: 'test-id' }, error: null })

vi.mock('resend', () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: sendMock },
  })),
}))

import { sendBookingNotificationEmail } from '../../src/lib/resend'

describe('sendBookingNotificationEmail', () => {
  beforeEach(() => {
    sendMock.mockClear()
    process.env.RESEND_API_KEY = 'test-key'
    process.env.BOOKING_NOTIFICATION_EMAIL = 'staff@laimas.lv'
  })

  it('sends an email with the booking details', async () => {
    await sendBookingNotificationEmail({
      name: 'Anna Bērziņa',
      phone: '+371 20000000',
      email: 'anna@example.com',
      message: 'Looking for sand therapy for my son.',
      serviceName: 'Smilšu spēles terapija',
    })

    expect(sendMock).toHaveBeenCalledTimes(1)
    const call = sendMock.mock.calls[0][0]
    expect(call.to).toBe('staff@laimas.lv')
    expect(call.subject).toContain('Anna Bērziņa')
    expect(call.text).toContain('Smilšu spēles terapija')
    expect(call.text).toContain('anna@example.com')
  })

  it('throws if BOOKING_NOTIFICATION_EMAIL is not set', async () => {
    delete process.env.BOOKING_NOTIFICATION_EMAIL

    await expect(
      sendBookingNotificationEmail({
        name: 'Test',
        phone: '123',
        email: 'test@example.com',
      }),
    ).rejects.toThrow('BOOKING_NOTIFICATION_EMAIL')
  })
})
```

- [ ] **Step 5: Run the test to verify it fails**

```bash
npx vitest run tests/unit/resend.test.ts
```

Expected: FAIL — `src/lib/resend.ts` does not exist yet.

- [ ] **Step 6: Write `src/lib/resend.ts`**

```ts
import { Resend } from 'resend'

export type BookingNotification = {
  name: string
  phone: string
  email: string
  message?: string
  serviceName?: string
}

export async function sendBookingNotificationEmail(
  booking: BookingNotification,
): Promise<void> {
  const to = process.env.BOOKING_NOTIFICATION_EMAIL
  if (!to) {
    throw new Error('BOOKING_NOTIFICATION_EMAIL env var is not set')
  }

  const resend = new Resend(process.env.RESEND_API_KEY)

  await resend.emails.send({
    from: 'LAIMAS website <bookings@laimas.lv>',
    to,
    subject: `New booking request from ${booking.name}`,
    text: [
      `Name: ${booking.name}`,
      `Phone: ${booking.phone}`,
      `Email: ${booking.email}`,
      `Service: ${booking.serviceName ?? 'Not specified'}`,
      `Message: ${booking.message ?? '(none)'}`,
    ].join('\n'),
  })
}
```

- [ ] **Step 7: Run the test to verify it passes**

```bash
npx vitest run tests/unit/resend.test.ts
```

Expected: PASS (2 tests).

- [ ] **Step 8: Commit**

```bash
git add src/lib/resend.ts tests/unit/resend.test.ts vitest.config.ts package.json package-lock.json
git commit -m "Add Resend booking notification helper with unit tests"
```

---

## Task 12: Wire the Bookings afterChange hook

**Files:**
- Modify: `src/collections/Bookings.ts`

**Interfaces:**
- Consumes: `sendBookingNotificationEmail` from Task 11.
- Produces: every new Booking document created via the public API triggers a notification email.

- [ ] **Step 1: Add the hook to `src/collections/Bookings.ts`**

```ts
import type { CollectionConfig } from 'payload'
import { sendBookingNotificationEmail } from '../lib/resend'

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'service', 'createdAt'],
  },
  access: {
    create: () => true,
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'phone', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'service', type: 'relationship', relationTo: 'services', required: false },
    { name: 'message', type: 'textarea', required: false },
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return

        let serviceName: string | undefined
        if (doc.service) {
          const serviceId = typeof doc.service === 'object' ? doc.service.id : doc.service
          const service = await req.payload.findByID({
            collection: 'services',
            id: serviceId,
          })
          serviceName = service?.title
        }

        await sendBookingNotificationEmail({
          name: doc.name,
          phone: doc.phone,
          email: doc.email,
          message: doc.message,
          serviceName,
        })
      },
    ],
  },
}
```

- [ ] **Step 2: Verify manually**

```bash
npm run dev
```

```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","phone":"+371 20000000","email":"test@example.com","message":"Hello"}'
```

Expected: `201` response, and (given a valid `RESEND_API_KEY`) an email arrives at `BOOKING_NOTIFICATION_EMAIL`. If `RESEND_API_KEY` isn't a real key yet, confirm instead that the server logs a Resend API error (not a crash) — the hook still ran.

- [ ] **Step 3: Commit**

```bash
git add src/collections/Bookings.ts
git commit -m "Send booking notification email on new submission"
```

---

## Task 13: Tailwind design tokens from DESIGN.md

**Files:**
- Modify: `tailwind.config.ts` (created by Task 1's scaffold, or create if absent)
- Create: `src/app/(frontend)/globals.css`
- Modify: `package.json` (add `tailwindcss`, `postcss`, `autoprefixer` if not already present from scaffold)

**Interfaces:**
- Produces: Tailwind color tokens (`pine`, `linen`, `terracotta`, `sage`, `charcoal`), font families (`font-serif` → EB Garamond, `font-sans` → Plus Jakarta Sans), and box-shadow utilities (`shadow-soft`, `shadow-hover`) that all component tasks (14-20) use.

- [ ] **Step 1: Install Tailwind if not already present from scaffold**

```bash
npm install -D tailwindcss postcss autoprefixer
```

- [ ] **Step 2: Write `tailwind.config.ts`**

Per the Global Constraints note: DESIGN.md is authoritative for typography, so headings use **EB Garamond** (not the mockup HTML's Cormorant Garamond).

```ts
import type { Config } from 'tailwindcss'

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pine: {
          50: '#f2f6f3',
          100: '#e1ece3',
          200: '#c5dacb',
          600: '#2f693f',
          700: '#245230',
          800: '#1b3d22',
          900: '#15311b',
        },
        linen: {
          50: '#FAF8F5',
          100: '#F3EFE9',
          200: '#E8E1D5',
          300: '#DACDBB',
        },
        terracotta: {
          500: '#D97736',
          600: '#C86D51',
          700: '#A9543B',
        },
        sage: '#7A8F78',
        charcoal: '#2D312E',
      },
      fontFamily: {
        serif: ['"EB Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(27, 61, 34, 0.05)',
        hover: '0 14px 40px rgba(27, 61, 34, 0.10)',
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        lg: '1rem',
        xl: '1.5rem',
      },
    },
  },
  plugins: [],
} satisfies Config
```

- [ ] **Step 3: Write `src/app/(frontend)/globals.css`**

```css
@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  @apply bg-linen-50 text-charcoal font-sans antialiased;
}

.text-balance {
  text-wrap: balance;
}
```

- [ ] **Step 4: Verify Tailwind compiles**

```bash
npm run dev
```

Confirm no PostCSS/Tailwind build errors in the terminal (there's no page consuming these classes yet — this step just confirms the config is valid).

- [ ] **Step 5: Commit**

```bash
git add tailwind.config.ts "src/app/(frontend)/globals.css" package.json package-lock.json
git commit -m "Add Tailwind design tokens from DESIGN.md"
```

---

## Task 14: Locale routing (no next-intl dependency)

**Files:**
- Create: `src/i18n/locales.ts`
- Create: `src/i18n/messages/lv.json`
- Create: `src/i18n/messages/en.json`
- Create: `src/i18n/getMessages.ts`
- Create: `middleware.ts` (repo root)

**Interfaces:**
- Produces: `locales: readonly ['lv', 'en']`, `type Locale = 'lv' | 'en'`, `defaultLocale: Locale`, `isLocale(value: string): value is Locale`, `getMessages(locale: Locale)` returning a typed messages object. Later tasks (layout, Nav, Footer, BookingForm) import these.
- Design note: a hand-rolled locale layer instead of next-intl — only 4 pages and a handful of static UI strings, so a full i18n library is unneeded weight (YAGNI); CMS content localization is entirely handled by Payload already.

- [ ] **Step 1: Write `src/i18n/locales.ts`**

```ts
export const locales = ['lv', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'lv'

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}
```

- [ ] **Step 2: Write `src/i18n/messages/lv.json`**

```json
{
  "topBar": {
    "location": "Rīga, Latvija"
  },
  "nav": {
    "cta": "Pieteikt vizīti"
  },
  "bookingForm": {
    "title": "Pieteikt konsultāciju vai nodarbību",
    "subtitle": "Aizpildiet īso formu un mēs ar jums sazināsimies tuvākajā laikā.",
    "name": "Vārds un Uzvārds",
    "phone": "Tālruņa numurs",
    "email": "E-pasts",
    "service": "Interesējošais pakalpojums",
    "message": "Komentārs vai jautājums (pēc izvēles)",
    "submit": "Nosūtīt pieteikumu",
    "success": "Paldies! Mēs ar jums sazināsimies tuvākajā laikā.",
    "error": "Neizdevās nosūtīt pieteikumu. Lūdzu, mēģiniet vēlreiz vai zvaniet mums."
  },
  "footer": {
    "sections": "Sadaļas",
    "contacts": "Kontakti",
    "copyright": "Autortiesības www.laimas.lv © 2026"
  }
}
```

- [ ] **Step 3: Write `src/i18n/messages/en.json`**

```json
{
  "topBar": {
    "location": "Riga, Latvia"
  },
  "nav": {
    "cta": "Book an appointment"
  },
  "bookingForm": {
    "title": "Book a consultation or session",
    "subtitle": "Fill out the short form and we'll get back to you shortly.",
    "name": "Full name",
    "phone": "Phone number",
    "email": "Email",
    "service": "Service you're interested in",
    "message": "Comment or question (optional)",
    "submit": "Submit request",
    "success": "Thank you! We'll be in touch with you shortly.",
    "error": "Couldn't send your request. Please try again or call us."
  },
  "footer": {
    "sections": "Sections",
    "contacts": "Contact",
    "copyright": "Copyright www.laimas.lv © 2026"
  }
}
```

- [ ] **Step 4: Write `src/i18n/getMessages.ts`**

```ts
import type { Locale } from './locales'
import lv from './messages/lv.json'
import en from './messages/en.json'

const messages = { lv, en }

export type Messages = typeof lv

export function getMessages(locale: Locale): Messages {
  return messages[locale]
}
```

- [ ] **Step 5: Write `middleware.ts` at the repo root**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { defaultLocale, isLocale } from './src/i18n/locales'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
    return NextResponse.next()
  }

  const [, maybeLocale] = pathname.split('/')
  if (isLocale(maybeLocale)) {
    return NextResponse.next()
  }

  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/((?!_next|favicon.ico).*)'],
}
```

- [ ] **Step 6: Verify with a temporary placeholder page**

Task 16 adds the real `[locale]` route tree. For now, confirm the middleware doesn't break `/admin`:

```bash
npm run dev
```

Visit `http://localhost:3000/admin` — should still load normally (unaffected by the middleware's early-return).

- [ ] **Step 7: Commit**

```bash
git add src/i18n middleware.ts
git commit -m "Add locale routing and UI message dictionaries"
```

---

## Task 15: Shared layout components (TopUtilityBar, Nav, Footer)

**Files:**
- Create: `src/lib/payload.ts`
- Create: `src/components/TopUtilityBar.tsx`
- Create: `src/components/Nav.tsx`
- Create: `src/components/Footer.tsx`

**Interfaces:**
- Consumes: `getMessages` (Task 14), Payload's `SiteSettings` global shape (Task 8).
- Produces: `getPayloadClient(): Promise<Payload>` (cached local API client), and three components consumed by the `[locale]` layout in Task 16.

- [ ] **Step 1: Write `src/lib/payload.ts`**

```ts
import { getPayload, type Payload } from 'payload'
import config from '../payload.config'

let cached: Promise<Payload> | null = null

export function getPayloadClient(): Promise<Payload> {
  if (!cached) {
    cached = getPayload({ config })
  }
  return cached
}
```

- [ ] **Step 2: Write `src/components/TopUtilityBar.tsx`**

Port the static structure (contact icons, hours icon) from
`sources/stitch_modern_website_redesign/laimas_imenes_atbalsta_centrs_modern_desktop/code.html` lines 64-97, replacing hard-coded text with props:

```tsx
type Props = {
  phone: string
  email: string
  hoursLabel: string
  locationLabel: string
}

export function TopUtilityBar({ phone, email, hoursLabel, locationLabel }: Props) {
  return (
    <header className="border-b border-linen-200 bg-linen-100/80 backdrop-blur-md text-xs font-medium text-pine-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <a className="hover:text-pine-900 transition-colors" href={`tel:${phone.replace(/\s+/g, '')}`}>
            {phone}
          </a>
          <a className="hidden sm:inline hover:text-pine-900 transition-colors" href={`mailto:${email}`}>
            {email}
          </a>
          <span className="hidden md:inline text-charcoal/60">{hoursLabel}</span>
        </div>
        <span className="text-charcoal/60 hidden sm:inline">{locationLabel}</span>
      </div>
    </header>
  )
}
```

- [ ] **Step 3: Write `src/components/Nav.tsx`**

```tsx
import Link from 'next/link'
import type { Locale } from '../i18n/locales'
import type { Messages } from '../i18n/getMessages'

type Props = {
  locale: Locale
  logoLabel: string
  navLabels: {
    home: string
    about: string
    services: string
    contact: string
  }
  messages: Messages
}

export function Nav({ locale, logoLabel, navLabels, messages }: Props) {
  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-linen-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-24">
          <Link href={`/${locale}`} className="text-2xl font-serif font-bold tracking-wider text-pine-800">
            {logoLabel}
          </Link>
          <div className="hidden xl:flex items-center space-x-7 text-sm font-medium text-charcoal/80">
            <Link href={`/${locale}`} className="hover:text-pine-800 transition-colors">{navLabels.home}</Link>
            <Link href={`/${locale}/par-mums`} className="hover:text-pine-800 transition-colors">{navLabels.about}</Link>
            <Link href={`/${locale}/pakalpojumi`} className="hover:text-pine-800 transition-colors">{navLabels.services}</Link>
            <Link href={`/${locale}/cenas-kontakti`} className="hover:text-pine-800 transition-colors">{navLabels.contact}</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/cenas-kontakti#pieteikt`}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-pine-800 hover:bg-pine-700 shadow-md transition-all"
            >
              {messages.nav.cta}
            </Link>
            <Link
              href={`/${locale === 'lv' ? 'en' : 'lv'}`}
              className="text-xs font-semibold text-pine-800/70 hover:text-pine-800 uppercase"
            >
              {locale === 'lv' ? 'EN' : 'LV'}
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
```

Note: the language-switch link swaps the locale segment only; it always points to the equivalent page's home (`/en` or `/lv`) rather than trying to preserve the current sub-path, since route segment strings are identical across locales — a follow-up polish (not required by the spec) could preserve the sub-path by reading the current pathname client-side.

- [ ] **Step 4: Write `src/components/Footer.tsx`**

```tsx
import Link from 'next/link'
import type { Locale } from '../i18n/locales'
import type { Messages } from '../i18n/getMessages'

type Props = {
  locale: Locale
  logoLabel: string
  navLabels: {
    home: string
    about: string
    services: string
    contact: string
  }
  phone: string
  email: string
  address: string
  messages: Messages
}

export function Footer({ locale, logoLabel, navLabels, phone, email, address, messages }: Props) {
  return (
    <footer className="bg-pine-900 text-linen-100 pt-16 pb-12 border-t border-pine-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-pine-800/80">
          <div className="md:col-span-5 space-y-4">
            <span className="font-serif text-2xl font-bold tracking-wider text-white">{logoLabel}</span>
          </div>
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-widest text-linen-300">{messages.footer.sections}</h4>
            <ul className="space-y-2 text-xs text-linen-200/80">
              <li><Link href={`/${locale}`} className="hover:text-white transition-colors">{navLabels.home}</Link></li>
              <li><Link href={`/${locale}/par-mums`} className="hover:text-white transition-colors">{navLabels.about}</Link></li>
              <li><Link href={`/${locale}/pakalpojumi`} className="hover:text-white transition-colors">{navLabels.services}</Link></li>
              <li><Link href={`/${locale}/cenas-kontakti`} className="hover:text-white transition-colors">{navLabels.contact}</Link></li>
            </ul>
          </div>
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-widest text-linen-300">{messages.footer.contacts}</h4>
            <p className="text-xs text-linen-200/80">{phone}</p>
            <p className="text-xs text-linen-200/80">{email}</p>
            <p className="text-xs text-linen-200/80">{address}</p>
          </div>
        </div>
        <div className="pt-8 text-xs text-linen-300/70">
          <p>{messages.footer.copyright}</p>
        </div>
      </div>
    </footer>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add src/lib/payload.ts src/components/TopUtilityBar.tsx src/components/Nav.tsx src/components/Footer.tsx
git commit -m "Add shared layout components and Payload local API client"
```

---

## Task 16: Locale layout + Home page

**Files:**
- Create: `src/app/(frontend)/[locale]/layout.tsx`
- Create: `src/app/(frontend)/[locale]/page.tsx`

**Interfaces:**
- Consumes: `getPayloadClient` (Task 15), `isLocale`/`getMessages` (Task 14), `TopUtilityBar`/`Nav`/`Footer` (Task 15).
- Produces: the `/lv` and `/en` routes render with shared chrome and the Home page's hero section.

- [ ] **Step 1: Write `src/app/(frontend)/[locale]/layout.tsx`**

```tsx
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { isLocale, type Locale } from '../../../i18n/locales'
import { getMessages } from '../../../i18n/getMessages'
import { getPayloadClient } from '../../../lib/payload'
import { TopUtilityBar } from '../../../components/TopUtilityBar'
import { Nav } from '../../../components/Nav'
import { Footer } from '../../../components/Footer'
import '../globals.css'

type Props = {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const messages = getMessages(locale)
  const payload = await getPayloadClient()
  const siteSettings = await payload.findGlobal({ slug: 'site-settings', locale })

  return (
    <html lang={locale}>
      <body>
        <TopUtilityBar
          phone={siteSettings.phone}
          email={siteSettings.email}
          hoursLabel={siteSettings.hoursLabel}
          locationLabel={messages.topBar.location}
        />
        <Nav
          locale={locale}
          logoLabel="LAIMAS"
          navLabels={siteSettings.navLabels}
          messages={messages}
        />
        {children}
        <Footer
          locale={locale}
          logoLabel="LAIMAS"
          navLabels={siteSettings.navLabels}
          phone={siteSettings.phone}
          email={siteSettings.email}
          address={siteSettings.address}
          messages={messages}
        />
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Write `src/app/(frontend)/[locale]/page.tsx`**

Port the hero visual card structure from
`sources/stitch_modern_website_redesign/laimas_imenes_atbalsta_centrs_modern_desktop/code.html` lines 136-210 (the "HeroSection" block, right-column emblem card and stat tiles), replacing copy with `homePage` fields:

```tsx
import Link from 'next/link'
import { isLocale, type Locale } from '../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../lib/payload'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function HomePage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const payload = await getPayloadClient()
  const homePage = await payload.findGlobal({ slug: 'home-page', locale })

  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:py-24 bg-gradient-to-b from-linen-100 to-linen-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pine-100/70 border border-pine-200 text-pine-800 text-xs font-semibold uppercase tracking-wider">
              {homePage.eyebrow}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-pine-900 leading-tight text-balance">
              {homePage.heading}
            </h1>
            <div className="p-6 rounded-2xl bg-white/80 backdrop-blur-sm border border-linen-200 shadow-soft">
              <p className="text-base sm:text-lg text-charcoal/90 leading-relaxed">{homePage.introText}</p>
              {homePage.secondaryText && (
                <p className="mt-3 text-sm sm:text-base text-charcoal/80 leading-relaxed">{homePage.secondaryText}</p>
              )}
            </div>
            <div className="pt-2 flex flex-wrap gap-4 items-center">
              <Link href={`/${locale}/pakalpojumi`} className="px-7 py-3.5 rounded-xl bg-pine-800 hover:bg-pine-700 text-white font-semibold text-sm shadow-md transition-all">
                {homePage.primaryCtaLabel}
              </Link>
              <Link href={`/${locale}/par-mums#filozofija`} className="px-7 py-3.5 rounded-xl bg-white border border-pine-200 text-pine-800 font-semibold text-sm hover:bg-pine-50 transition-all">
                {homePage.secondaryCtaLabel}
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md bg-white rounded-3xl p-8 shadow-hover border border-linen-200">
              <div className="grid grid-cols-2 gap-4">
                {homePage.stats?.map((stat, index) => (
                  <div key={index} className="p-4 rounded-xl bg-linen-100/60 border border-linen-200 text-center">
                    <span className="block font-serif text-3xl font-bold text-pine-800">{stat.value}</span>
                    <span className="text-xs text-charcoal/70 font-medium">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 3: Delete the scaffold's default root page/layout if they conflict**

If Task 1's scaffold left a `src/app/(frontend)/page.tsx` / `layout.tsx` at the root of `(frontend)` (outside `[locale]`), remove them — all frontend routes now live under `[locale]`.

- [ ] **Step 4: Verify**

```bash
npm run dev
```

Visit `http://localhost:3000/` — should redirect to `/lv` and render the hero with seeded copy. Visit `http://localhost:3000/en` — should render the English hero copy.

- [ ] **Step 5: Commit**

```bash
git add "src/app/(frontend)/[locale]"
git commit -m "Add locale layout and Home page"
```

---

## Task 17: Services page

**Files:**
- Create: `src/components/ServiceCard.tsx`
- Create: `src/app/(frontend)/[locale]/pakalpojumi/page.tsx`

**Interfaces:**
- Consumes: `services` collection (Task 5), `services-page` global (Task 9).
- Produces: the Services page rendering all seeded services as cards.

- [ ] **Step 1: Write `src/components/ServiceCard.tsx`**

Port the card structure from
`sources/stitch_modern_website_redesign/laimas_imenes_atbalsta_centrs_modern_desktop/code.html` lines 227-350 (icon badge, title, description, footer row), simplified to a single reusable card (icon shown as a text/emoji-free colored badge rather than per-service inline SVGs, to avoid hard-coding six different SVG paths from the mockup into this component):

```tsx
type Props = {
  title: string
  description: string
  formatLabel?: string
  durationLabel?: string
}

export function ServiceCard({ title, description, formatLabel, durationLabel }: Props) {
  return (
    <article className="p-8 rounded-2xl bg-linen-50 border border-linen-200 hover:border-pine-600/40 hover:shadow-hover transition-all duration-300 flex flex-col justify-between">
      <div>
        <div className="w-12 h-12 rounded-xl bg-white border border-linen-200 flex items-center justify-center text-pine-800 shadow-sm">
          <span className="w-3 h-3 rounded-full bg-pine-700" />
        </div>
        <h3 className="text-xl font-serif font-bold text-pine-900 mt-6">{title}</h3>
        <p className="text-sm text-charcoal/70 mt-3 leading-relaxed">{description}</p>
      </div>
      {(formatLabel || durationLabel) && (
        <div className="mt-6 pt-4 border-t border-linen-200 flex items-center justify-between">
          {formatLabel && <span className="text-xs font-semibold text-pine-800">{formatLabel}</span>}
          {durationLabel && <span className="text-xs text-charcoal/50">{durationLabel}</span>}
        </div>
      )}
    </article>
  )
}
```

- [ ] **Step 2: Write `src/app/(frontend)/[locale]/pakalpojumi/page.tsx`**

```tsx
import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../../lib/payload'
import { ServiceCard } from '../../../../components/ServiceCard'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function ServicesPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const payload = await getPayloadClient()
  const servicesPage = await payload.findGlobal({ slug: 'services-page', locale })
  const { docs: services } = await payload.find({
    collection: 'services',
    locale,
    sort: 'order',
    limit: 100,
  })

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-widest text-terracotta-600 font-bold">{servicesPage.eyebrow}</span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900 mt-2">{servicesPage.heading}</h1>
          <p className="mt-4 text-charcoal/70 text-sm sm:text-base">{servicesPage.introText}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              title={service.title}
              description={service.description}
              formatLabel={service.formatLabel ?? undefined}
              durationLabel={service.durationLabel ?? undefined}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

Visit `http://localhost:3000/lv/pakalpojumi` and `http://localhost:3000/en/pakalpojumi` — confirm all 6 seeded services render in the correct language.

- [ ] **Step 4: Commit**

```bash
git add src/components/ServiceCard.tsx "src/app/(frontend)/[locale]/pakalpojumi"
git commit -m "Add Services page"
```

---

## Task 18: About page with philosophy symbols

**Files:**
- Create: `src/components/PhilosophySymbol.tsx`
- Create: `src/app/(frontend)/[locale]/par-mums/page.tsx`

**Interfaces:**
- Consumes: `about-page` global (Task 9), including `philosophySymbols` array.
- Produces: the About page with intro copy and the Laimas symbols section.

- [ ] **Step 1: Write `src/components/PhilosophySymbol.tsx`**

Port the two SVG icon markups verbatim from
`sources/stitch_modern_website_redesign/laimas_imenes_atbalsta_centrs_modern_desktop/code.html` lines 374-410 (`Laimas Zīme` chevrons and `Laimas Slotiņa` herringbone) as a `variant` prop so both card instances share one component:

```tsx
type Props = {
  variant: 'zime' | 'slotina'
  name: string
  subtitle: string
  description: string
}

function SymbolIcon({ variant }: { variant: Props['variant'] }) {
  if (variant === 'zime') {
    return (
      <svg className="w-full h-full" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" viewBox="0 0 100 60">
        <path d="M15 15 L50 45 L85 15" />
        <path d="M25 15 L50 38 L75 15" />
        <path d="M35 15 L50 31 L65 15" />
      </svg>
    )
  }
  return (
    <svg className="w-full h-full" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4.5" viewBox="0 0 140 60">
      <line strokeWidth="4" x1="10" x2="130" y1="30" y2="30" />
      <line x1="20" x2="35" y1="12" y2="30" />
      <line x1="20" x2="35" y1="48" y2="30" />
      <line x1="38" x2="53" y1="12" y2="30" />
      <line x1="38" x2="53" y1="48" y2="30" />
      <line strokeWidth="4" x1="65" x2="65" y1="10" y2="50" />
      <line strokeWidth="4" x1="75" x2="75" y1="10" y2="50" />
      <line x1="102" x2="87" y1="12" y2="30" />
      <line x1="102" x2="87" y1="48" y2="30" />
      <line x1="120" x2="105" y1="12" y2="30" />
      <line x1="120" x2="105" y1="48" y2="30" />
    </svg>
  )
}

export function PhilosophySymbol({ variant, name, subtitle, description }: Props) {
  return (
    <div className="bg-white rounded-2xl p-7 border border-linen-200 shadow-soft flex flex-col items-center text-center">
      <div className="w-24 h-16 flex items-center justify-center text-pine-800 mb-4">
        <SymbolIcon variant={variant} />
      </div>
      <h3 className="text-xl font-serif font-bold text-pine-900">{name}</h3>
      <p className="text-xs uppercase font-semibold tracking-wider text-terracotta-600 mt-1">{subtitle}</p>
      <p className="text-sm text-charcoal/75 mt-3 leading-relaxed">{description}</p>
    </div>
  )
}
```

- [ ] **Step 2: Write `src/app/(frontend)/[locale]/par-mums/page.tsx`**

```tsx
import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../../lib/payload'
import { PhilosophySymbol } from '../../../../components/PhilosophySymbol'

type Props = {
  params: Promise<{ locale: string }>
}

const variants: Array<'zime' | 'slotina'> = ['zime', 'slotina']

export default async function AboutPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const payload = await getPayloadClient()
  const aboutPage = await payload.findGlobal({ slug: 'about-page', locale })

  return (
    <>
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900">{aboutPage.heading}</h1>
          <p className="mt-4 text-charcoal/80 text-sm sm:text-base leading-relaxed">{aboutPage.introText}</p>
        </div>
      </section>
      <section id="filozofija" className="py-20 bg-linen-100/70 border-y border-linen-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-14">
            <span className="inline-block text-xs uppercase tracking-widest text-pine-700 font-bold bg-white px-3 py-1 rounded-full border border-linen-300/60 shadow-sm">
              {aboutPage.philosophyEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-pine-900 leading-snug">
              {aboutPage.philosophyQuote}
            </h2>
            <p className="max-w-3xl mx-auto text-charcoal/80 text-sm sm:text-base leading-relaxed text-balance pt-2">
              {aboutPage.philosophyIntro}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {aboutPage.philosophySymbols?.map((symbol, index) => (
              <PhilosophySymbol
                key={index}
                variant={variants[index] ?? 'zime'}
                name={symbol.name}
                subtitle={symbol.subtitle}
                description={symbol.description}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

Visit `http://localhost:3000/lv/par-mums` and `http://localhost:3000/en/par-mums` — confirm both philosophy symbol cards render with correct icons and translated text.

- [ ] **Step 4: Commit**

```bash
git add src/components/PhilosophySymbol.tsx "src/app/(frontend)/[locale]/par-mums"
git commit -m "Add About page with philosophy symbols section"
```

---

## Task 19: Booking form component

**Files:**
- Create: `src/components/BookingForm.tsx`

**Interfaces:**
- Consumes: `Messages['bookingForm']` shape (Task 14), a list of `{ id: string; title: string }` services (fetched by the page in Task 20 and passed in as a prop).
- Produces: `<BookingForm services={...} messages={...} />`, posting to Payload's auto-generated `POST /api/bookings` endpoint (from Task 7). A `role="status"` element on success and `role="alert"` on error, targeted by Task 20's Playwright test.

- [ ] **Step 1: Write `src/components/BookingForm.tsx`**

```tsx
'use client'

import { useState, type FormEvent } from 'react'
import type { Messages } from '../i18n/getMessages'

type Service = { id: string; title: string }

type Props = {
  services: Service[]
  messages: Messages['bookingForm']
}

export function BookingForm({ services, messages }: Props) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('submitting')

    const form = event.currentTarget
    const data = new FormData(form)

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          phone: data.get('phone'),
          email: data.get('email'),
          service: data.get('service') || undefined,
          message: data.get('message') || undefined,
        }),
      })

      if (!response.ok) throw new Error('Request failed')

      setStatus('success')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <p role="status" className="text-sm font-semibold text-pine-800">
        {messages.success}
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-xl font-serif font-bold text-pine-900 mb-2">{messages.title}</h3>
      <p className="text-xs text-charcoal/70 mb-6">{messages.subtitle}</p>
      <div>
        <label className="block text-xs font-semibold text-charcoal/80 mb-1" htmlFor="name">{messages.name}</label>
        <input id="name" name="name" type="text" required className="w-full text-sm rounded-xl border border-linen-300 py-2.5 px-3.5" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-charcoal/80 mb-1" htmlFor="phone">{messages.phone}</label>
          <input id="phone" name="phone" type="tel" required className="w-full text-sm rounded-xl border border-linen-300 py-2.5 px-3.5" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-charcoal/80 mb-1" htmlFor="email">{messages.email}</label>
          <input id="email" name="email" type="email" required className="w-full text-sm rounded-xl border border-linen-300 py-2.5 px-3.5" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-charcoal/80 mb-1" htmlFor="service">{messages.service}</label>
        <select id="service" name="service" className="w-full text-sm rounded-xl border border-linen-300 py-2.5 px-3.5 text-charcoal/80">
          <option value="">—</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>{service.title}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold text-charcoal/80 mb-1" htmlFor="message">{messages.message}</label>
        <textarea id="message" name="message" rows={3} className="w-full text-sm rounded-xl border border-linen-300 py-2.5 px-3.5" />
      </div>
      <button
        type="submit"
        disabled={status === 'submitting'}
        className="w-full py-3.5 px-4 rounded-xl bg-pine-800 hover:bg-pine-700 text-white font-semibold text-sm shadow-md transition duration-200 disabled:opacity-60"
      >
        {messages.submit}
      </button>
      {status === 'error' && (
        <p role="alert" className="text-red-600 text-sm">{messages.error}</p>
      )}
    </form>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/BookingForm.tsx
git commit -m "Add BookingForm component"
```

---

## Task 20: Contact page + Playwright smoke test

**Files:**
- Create: `src/components/PricingTable.tsx`
- Create: `src/app/(frontend)/[locale]/cenas-kontakti/page.tsx`
- Create: `playwright.config.ts`
- Create: `tests/e2e/booking-form.spec.ts`
- Modify: `package.json` (add `@playwright/test` devDependency and `test:e2e` script)

**Interfaces:**
- Consumes: `pricing-items` collection (Task 6), `contact-page` global (Task 9), `BookingForm` (Task 19).
- Produces: the final page of the site, and the spec's required Playwright smoke test.

- [ ] **Step 1: Write `src/components/PricingTable.tsx`**

```tsx
type PricingItem = {
  id: string
  label: string
  price: number
  unitLabel?: string
}

type Props = {
  items: PricingItem[]
}

export function PricingTable({ items }: Props) {
  return (
    <ul className="divide-y divide-linen-200">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between py-3">
          <span className="text-sm text-charcoal/80">{item.label}</span>
          <span className="text-sm font-semibold text-pine-800">
            {item.price} € {item.unitLabel}
          </span>
        </li>
      ))}
    </ul>
  )
}
```

- [ ] **Step 2: Write `src/app/(frontend)/[locale]/cenas-kontakti/page.tsx`**

```tsx
import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../../lib/payload'
import { getMessages } from '../../../../i18n/getMessages'
import { PricingTable } from '../../../../components/PricingTable'
import { BookingForm } from '../../../../components/BookingForm'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function ContactPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const messages = getMessages(locale)
  const payload = await getPayloadClient()

  const contactPage = await payload.findGlobal({ slug: 'contact-page', locale })
  const { docs: pricingItems } = await payload.find({
    collection: 'pricing-items',
    locale,
    sort: 'order',
    limit: 100,
  })
  const { docs: services } = await payload.find({
    collection: 'services',
    locale,
    sort: 'order',
    limit: 100,
  })

  return (
    <section id="pieteikt" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-linen-100 rounded-3xl p-8 sm:p-12 border border-linen-200 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs uppercase tracking-widest text-terracotta-600 font-bold">{contactPage.eyebrow}</span>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900">{contactPage.heading}</h1>
              <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">{contactPage.introText}</p>
              <div className="p-4 rounded-xl bg-white/70 border border-linen-200 mt-6">
                <p className="text-xs text-charcoal/70 mb-3">{contactPage.pricingPolicyText}</p>
                <PricingTable
                  items={pricingItems.map((item) => ({
                    id: item.id,
                    label: item.label,
                    price: item.price,
                    unitLabel: item.unitLabel ?? undefined,
                  }))}
                />
              </div>
            </div>
            <div className="lg:col-span-6 bg-white p-7 sm:p-9 rounded-2xl border border-linen-200 shadow-soft">
              <BookingForm
                services={services.map((service) => ({ id: service.id, title: service.title }))}
                messages={messages.bookingForm}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 3: Verify manually**

```bash
npm run dev
```

Visit `http://localhost:3000/lv/cenas-kontakti`, fill out and submit the booking form, and confirm the success message replaces the form.

- [ ] **Step 4: Install Playwright**

```bash
npm install -D @playwright/test
npx playwright install --with-deps chromium
```

- [ ] **Step 5: Write `playwright.config.ts`**

```ts
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120_000,
  },
  use: {
    baseURL: 'http://localhost:3000',
  },
})
```

- [ ] **Step 6: Write `tests/e2e/booking-form.spec.ts`**

Depends on the seed data from Task 10 already being present in the database the dev server points to.

```ts
import { test, expect } from '@playwright/test'

test('booking form happy path', async ({ page }) => {
  await page.goto('/lv/cenas-kontakti')

  await page.getByLabel('Vārds un Uzvārds').fill('Anna Bērziņa')
  await page.getByLabel('Tālruņa numurs').fill('+371 20000000')
  await page.getByLabel('E-pasts').fill('anna@example.com')
  await page.getByLabel('Komentārs vai jautājums').fill('Testa pieteikums.')

  await page.getByRole('button', { name: 'Nosūtīt pieteikumu' }).click()

  await expect(page.getByRole('status')).toBeVisible()
})
```

- [ ] **Step 7: Add the `test:e2e` script to `package.json`**

```json
"scripts": {
  "test:e2e": "playwright test"
}
```

- [ ] **Step 8: Run the test**

```bash
npm run test:e2e
```

Expected: PASS. (Requires the dev server's database to already have seeded services — rerun `npm run seed` first if the test environment is fresh.)

- [ ] **Step 9: Commit**

```bash
git add src/components/PricingTable.tsx "src/app/(frontend)/[locale]/cenas-kontakti" playwright.config.ts tests/e2e package.json package-lock.json
git commit -m "Add Contact page and booking form Playwright smoke test"
```

---

## Task 21: Final polish — type-check, lint, docs

**Files:**
- Modify: `tsconfig.json` (confirm `"strict": true`)
- Modify: `README.md` (create if the scaffold didn't produce one worth keeping)
- Modify: `package.json` (add `typecheck` script if missing)

**Interfaces:**
- Consumes: nothing new — this task verifies everything built in Tasks 1-20.

- [ ] **Step 1: Confirm strict TypeScript**

Open `tsconfig.json` and confirm `"compilerOptions": { "strict": true, ... }`. If not, set it and fix any resulting type errors.

- [ ] **Step 2: Add a `typecheck` script**

```json
"scripts": {
  "typecheck": "tsc --noEmit"
}
```

- [ ] **Step 3: Run type-check and lint, fix all errors**

```bash
npm run typecheck
npm run lint
```

Fix every reported error before proceeding — do not suppress with `@ts-ignore` or eslint-disable comments unless a specific error is a known false positive (document why inline if so).

- [ ] **Step 4: Run the full test suite**

```bash
npm run test
npm run test:e2e
```

Expected: all green.

- [ ] **Step 5: Write `README.md`**

```markdown
# LAIMAS Website

Bilingual (LV/EN) website for the LAIMAS family support center.

## Stack

Next.js 15 + Payload CMS 3 (mounted in-app) + Postgres (Neon) + Vercel Blob + Resend.

## Local development

1. Copy `.env.example` to `.env` and fill in real values (Neon connection
   string, a generated `PAYLOAD_SECRET`, a Vercel Blob token, a Resend API
   key, and the staff notification email).
2. `npm install`
3. `npm run seed` — populates sample LV/EN content.
4. `npm run dev` — visit `http://localhost:3000` (redirects to `/lv`) and
   `http://localhost:3000/admin` to manage content.

## Testing

- `npm run typecheck` / `npm run lint` — static checks.
- `npm run test` — Vitest unit tests.
- `npm run test:e2e` — Playwright smoke test (requires a running dev
  server and seeded data).

## Deployment

Deploy to Vercel. Set the same environment variables from `.env.example`
in the Vercel project settings (Production and Preview). Use a Vercel
Blob store and a Neon Postgres database (the Vercel-Neon integration can
provision this automatically).
```

- [ ] **Step 6: Commit**

```bash
git add tsconfig.json package.json README.md
git commit -m "Add typecheck script and project README"
```
