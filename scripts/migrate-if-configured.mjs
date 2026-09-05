import { execSync } from 'node:child_process'

// Production disables Payload's dev-mode schema push, so pending migrations
// must be applied explicitly. Runs automatically before `npm run build`
// (npm's `prebuild` convention) so every Vercel deploy stays in sync.
//
// Only runs on Vercel: local dev already stays current via schema push, and
// running `payload migrate` against a push-managed database triggers an
// interactive "data loss" confirmation that would hang a local build.
// Skipped on Preview deployments too, since those don't get a DATABASE_URL.
if (!process.env.VERCEL) {
  console.log('[prebuild] Not running on Vercel, skipping `payload migrate` (local dev uses schema push).')
  process.exit(0)
}

if (!process.env.DATABASE_URL) {
  console.log('[prebuild] DATABASE_URL not set, skipping `payload migrate`.')
  process.exit(0)
}

execSync('npx cross-env NODE_OPTIONS=--no-deprecation payload migrate', { stdio: 'inherit' })
