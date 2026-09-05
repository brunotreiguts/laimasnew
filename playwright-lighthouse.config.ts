import { defineConfig, devices } from '@playwright/test'

import 'dotenv/config'

// Separate from playwright.config.ts (the functional e2e suite) because
// Lighthouse needs a fixed --remote-debugging-port to attach over CDP, and
// meaningful performance numbers require an optimized production build
// rather than the dev server (unminified bundles, HMR, etc. tank the score
// and don't reflect what users actually experience).
export default defineConfig({
  testDir: './tests/lighthouse',
  testMatch: '**/*.lighthouse.spec.ts',
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chromium',
        launchOptions: {
          args: ['--remote-debugging-port=9222'],
        },
      },
    },
  ],
  webServer: {
    command: 'npm run build && npm run start',
    reuseExistingServer: true,
    url: 'http://localhost:3000',
    timeout: 180_000,
  },
})
