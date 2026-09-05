import type { Locale } from './locales'
import lv from './messages/lv.json'
import en from './messages/en.json'

const messages = { lv, en }

export type Messages = typeof lv

export function getMessages(locale: Locale): Messages {
  return messages[locale]
}
