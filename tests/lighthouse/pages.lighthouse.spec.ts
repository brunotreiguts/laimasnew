import { test } from '@playwright/test'
import { playAudit } from 'playwright-lighthouse'

// Runs against a production build (see playwright-lighthouse.config.ts),
// since dev-mode bundles/HMR make performance scores meaningless.
//
// Thresholds are a regression floor, not a target: accessibility/seo/
// best-practices should stay consistently high since they're mostly under
// our control, while performance depends on machine/network conditions the
// CI box doesn't fully control, so it's set low enough to only catch a
// real regression (e.g. a newly added render-blocking script).
const PORT = 9222
const THRESHOLDS = {
  performance: 40,
  accessibility: 90,
  'best-practices': 80,
  seo: 80,
}

const pages = [
  { path: '/lv', name: 'homepage' },
  { path: '/lv/specialisti', name: 'specialists list' },
  { path: '/lv/cenas', name: 'pricing page' },
]

for (const { path, name } of pages) {
  test(`${name} (${path}) meets baseline Lighthouse thresholds`, async ({ page }) => {
    await page.goto(path)
    await playAudit({
      page,
      port: PORT,
      thresholds: THRESHOLDS,
    })
  })
}
