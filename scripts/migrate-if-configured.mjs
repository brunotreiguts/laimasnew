import { execSync } from 'node:child_process'
import pg from 'pg'

// See payload.config.ts for why this is needed: Supabase's cert chain isn't
// in Node's default trusted root store.
const dbSSL = process.env.DATABASE_CA_CERT
  ? { ca: process.env.DATABASE_CA_CERT, rejectUnauthorized: true }
  : undefined

// Production disables Payload's dev-mode schema push, so pending migrations
// must be applied explicitly. Runs automatically before `npm run build`
// (npm's `prebuild` convention) so every Vercel deploy stays in sync.
//
// Only runs on Vercel: local dev already stays current via schema push.
// Skipped on Preview deployments too, since those don't get a DATABASE_URL.
if (!process.env.VERCEL) {
  console.log('[prebuild] Not running on Vercel, skipping `payload migrate` (local dev uses schema push).')
  process.exit(0)
}

if (!process.env.DATABASE_URL) {
  console.log('[prebuild] DATABASE_URL not set, skipping `payload migrate`.')
  process.exit(0)
}

// This database's schema was originally set up via Payload's dev-mode push
// (before migrations existed in this repo), which leaves a bookkeeping row
// (batch = -1) in payload_migrations. `payload migrate` asks for interactive
// confirmation whenever it finds that row — but a Vercel build has no TTY,
// so the prompt just hangs forever instead of failing. Clear the marker
// first so migrate runs non-interactively. This only removes a bookkeeping
// row (not schema or data), and every migration's up() in this repo is
// reviewed before being committed, so there's nothing to lose by skipping
// the confirmation.
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: dbSSL })
try {
  await client.connect()
  await client.query('DELETE FROM "payload_migrations" WHERE batch = -1')
} catch (err) {
  if (!/relation .* does not exist/.test(String(err))) {
    throw err
  }
} finally {
  await client.end()
}

execSync('npx cross-env NODE_OPTIONS=--no-deprecation payload migrate', { stdio: 'inherit' })
