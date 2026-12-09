# Fix High-Severity Vulnerabilities Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Clear all 3 `high` results from `npm audit` (one root cause: `happy-dom` <=21.0.3, GHSA-834v-8h66-3h79 and GHSA-c8p4-j97h-3vg8) without downgrading Payload.

**Architecture:** The three highs are one chain: `@payloadcms/richtext-lexical@3.94.2 -> @lexical/headless@0.50.0 -> happy-dom@20.14.6`. No Payload release fixes it yet (3.95.0 still pins `@lexical/headless@0.50.0`, which wants `happy-dom ^20.9.0`). Lexical itself moved to `happy-dom ^21.0.4` in 0.54.0. Fix: a scoped npm `overrides` entry forcing `happy-dom@^21.0.4` under `@lexical/headless`, plus one regression test proving the patched version is installed and Lexical's headless DOM still works.

**Tech Stack:** npm overrides, Payload 3.94.2, Next 16.5.1, Vitest 4 (default env `jsdom`).

**Spec:** `security-scan-report-2026-12-09-v2.pdf`, finding F1.

## Global Constraints

- Do NOT run `npm audit fix --force`: it downgrades `@payloadcms/richtext-lexical` to 3.78.0.
- Keep all `@payloadcms/*` and `payload` on the same version (currently 3.94.2).
- Override must be scoped to `@lexical/headless`, not global, so it is easy to delete later.
- Node >= 20 (happy-dom 21 requirement; local is v24).

## Review Focus

1. `withDOM` from `@lexical/headless/dom` is the only happy-dom consumer. It uses `Window`, `window.document`, `MutationObserver`, `DOMParser`, `getComputedStyle`, `happyDOM.close()`. Test must exercise it in a **node** environment (in `jsdom` env `globalThis.window` exists and `withDOM` short-circuits, so the test would pass vacuously).
2. Admin rich-text editor must still load and save (Lexical runs in the browser there, but server-side HTML/markdown converters use headless).
3. `package-lock.json` must actually resolve to 21.0.4+ (overrides are ignored if the lockfile is not regenerated).
4. Production build (`next build`) must succeed with the override.
5. The override becomes dead weight once Payload ships `@lexical/headless >= 0.54.0`; it must be removable.

---

### Task 1: Regression test (fails first)

**Files:**
- Create: `tests/unit/lexical-headless-dom.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// @vitest-environment node
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'
import { withDOM } from '@lexical/headless/dom'

const require = createRequire(import.meta.url)

describe('@lexical/headless DOM (happy-dom)', () => {
  it('uses a happy-dom version patched for GHSA-834v-8h66-3h79 / GHSA-c8p4-j97h-3vg8', () => {
    const headlessPkg = require.resolve('@lexical/headless/package.json')
    const happyPkg = createRequire(headlessPkg)('happy-dom/package.json') as { version: string }
    const [major, minor, patch] = happyPkg.version.split('.').map(Number)
    expect(major * 1e6 + minor * 1e3 + patch).toBeGreaterThanOrEqual(21_000_004)
  })

  it('still parses HTML through withDOM', () => {
    expect(globalThis.window).toBeUndefined() // proves withDOM really uses happy-dom
    const text = withDOM((win) => {
      const doc = new win.DOMParser().parseFromString('<p>Laimas <b>ok</b></p>', 'text/html')
      return doc.body.textContent
    })
    expect(text).toBe('Laimas ok')
    expect(globalThis.window).toBeUndefined() // globals restored
  })
})
```

- [ ] **Step 2: Run it, confirm the version test fails**

Run: `npx vitest run --config ./vitest.config.mts tests/unit/lexical-headless-dom.test.ts`
Expected: version test FAIL (`20014006` < `21000004`); `withDOM` test PASS.
(`@lexical/headless/dom` is a transitive dep, resolved through the package's `exports` map. Do not add it to `package.json`.)

### Task 2: Apply the override

**Files:**
- Modify: `package.json` (add top-level `overrides`)
- Modify: `package-lock.json` (regenerated)

- [ ] **Step 1: Add to `package.json`** (top level, next to `devDependencies`)

```json
  "overrides": {
    "@lexical/headless": {
      "happy-dom": "^21.0.4"
    }
  }
```

- [ ] **Step 2: Regenerate the lockfile**

Run: `npm install`
Then: `npm ls happy-dom --all`
Expected: `@lexical/headless@0.50.0 -> happy-dom@21.0.4 overridden`. (vitest may still show its own 20.x copy: it is an unused optional peer, vitest runs on `jsdom`. If `npm audit` still flags it, widen the override to top-level `"happy-dom": "^21.0.4"`.)

- [ ] **Step 3: Run the regression test**

Run: `npx vitest run --config ./vitest.config.mts tests/unit/lexical-headless-dom.test.ts`
Expected: 2 PASS.

- [ ] **Step 4: Confirm audit is clean of highs**

Run: `npm audit --audit-level=high`
Expected: exit 0; only the 5 moderate esbuild/drizzle-kit items remain (out of scope).

### Task 3: Full verification and commit

- [ ] **Step 1:** `npm run typecheck` → no errors.
- [ ] **Step 2:** `npm run test:unit` → all pass.
- [ ] **Step 3:** `npm run build` → succeeds. Before committing, run `git diff --stat` and make sure `src/app/(payload)/admin/importMap.js` is NOT modified (known local-dev corruption; revert with `git checkout` if it is).
- [ ] **Step 4:** `npm run test:e2e` → admin + booking-form specs pass (exercises the rich-text editor). Needs local DB running (`scripts/local-db.mjs`).
- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json tests/unit/lexical-headless-dom.test.ts
git commit -m "Force patched happy-dom under @lexical/headless (GHSA-834v-8h66-3h79, GHSA-c8p4-j97h-3vg8)"
```

### Task 4: Deploy and schedule removal

- [ ] **Step 1:** Deploy as usual; after deploy, open `https://www.laimas.lv/admin`, edit one Service's rich text, save, check the public page renders it.
- [ ] **Step 2:** Removal trigger: when `npm view @payloadcms/richtext-lexical@latest dependencies` shows `@lexical/headless` >= `0.54.0`, upgrade Payload, delete the `overrides` block, `npm install`, re-run Task 1's test (it keeps guarding the version).

## Rollback

Delete the `overrides` block, `git checkout package-lock.json`, `npm install`. Risk returns to the pre-fix state (low exposure: no untrusted HTML is converted server-side in `src/`).
