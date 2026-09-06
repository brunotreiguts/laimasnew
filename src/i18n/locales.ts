// English is disabled for now — kept out of the routable set rather than
// deleted, so re-enabling it later is a one-line change. Payload's CMS
// localization and src/i18n/messages/en.json are untouched; existing
// English content is preserved, just unreachable from the frontend.
export const locales = ['lv'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'lv'

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}
