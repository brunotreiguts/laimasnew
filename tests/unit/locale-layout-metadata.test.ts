import { describe, it, expect, vi } from 'vitest'

// next/font/google is a Next.js build-time compiler transform, not a real
// runtime export — it only works inside Next's own bundler, not vitest/vite.
vi.mock('next/font/google', () => {
  const mockFont = () => ({ variable: 'mock-font-variable' })
  return { Cinzel: mockFont, EB_Garamond: mockFont, Plus_Jakarta_Sans: mockFont }
})

import { generateMetadata } from '../../src/app/(frontend)/[locale]/layout'
import { getMessages } from '../../src/i18n/getMessages'

// Regression test for a real bug: the site had no <title>/<meta description>
// at all (Lighthouse: document-title audit scored 0), because no layout or
// page in the app defined metadata. generateMetadata is what fixes it.

describe('locale layout generateMetadata', () => {
  it('builds a default title and description from the lv messages', async () => {
    const metadata = await generateMetadata({ children: null, params: Promise.resolve({ locale: 'lv' }) })
    const messages = getMessages('lv')

    expect(metadata.title).toEqual({
      template: '%s — LAIMAS',
      default: `LAIMAS — ${messages.nav.tagline}`,
    })
    expect(metadata.description).toBe(messages.footer.tagline)
  })

  it('builds locale-specific metadata for en', async () => {
    const metadata = await generateMetadata({ children: null, params: Promise.resolve({ locale: 'en' }) })
    const messages = getMessages('en')

    expect((metadata.title as { default: string }).default).toBe(`LAIMAS — ${messages.nav.tagline}`)
    expect(metadata.description).toBe(messages.footer.tagline)
  })

  it('404s for an unsupported locale', async () => {
    await expect(
      generateMetadata({ children: null, params: Promise.resolve({ locale: 'fr' }) }),
    ).rejects.toThrow()
  })
})
