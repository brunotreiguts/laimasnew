import { describe, it, expect } from 'vitest'

import { isLocale, locales, defaultLocale } from '../../src/i18n/locales'

describe('isLocale', () => {
  it('accepts every configured locale', () => {
    for (const locale of locales) {
      expect(isLocale(locale)).toBe(true)
    }
  })

  it('rejects unsupported locale strings', () => {
    expect(isLocale('de')).toBe(false)
    expect(isLocale('')).toBe(false)
    expect(isLocale('LV')).toBe(false) // case-sensitive
    expect(isLocale('en')).toBe(false) // English is currently disabled
  })

  it('has a default locale that is itself valid', () => {
    expect(isLocale(defaultLocale)).toBe(true)
  })
})
