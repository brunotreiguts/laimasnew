import Link from 'next/link'
import type { Locale } from '../i18n/locales'
import type { Messages } from '../i18n/getMessages'

type Props = {
  locale: Locale
  logoLabel: string
  navLabels: {
    home: string
    services: string
    psychologists: string
    sandTherapy: string
    montessori: string
    specialEducation: string
    pricing: string
    contact: string
  }
  messages: Messages
}

export function Nav({ locale, logoLabel, navLabels, messages }: Props) {
  const links = [
    { href: `/${locale}`, label: navLabels.home },
    { href: `/${locale}#specialisti`, label: navLabels.services },
    { href: `/${locale}/psihologi`, label: navLabels.psychologists },
    { href: `/${locale}/smilsu-terapija`, label: navLabels.sandTherapy },
    { href: `/${locale}/montesori-skolina`, label: navLabels.montessori },
    { href: `/${locale}/specialais-pedagogs`, label: navLabels.specialEducation },
    { href: `/${locale}/cenas`, label: navLabels.pricing },
    { href: `/${locale}#kontakti`, label: navLabels.contact },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-linen-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-24">
          <Link href={`/${locale}`} className="text-2xl font-serif font-bold tracking-wider text-pine-800">
            {logoLabel}
          </Link>
          <div className="hidden xl:flex items-center space-x-6 text-sm font-medium text-charcoal/80">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-pine-800 transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}#kontakti`}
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
