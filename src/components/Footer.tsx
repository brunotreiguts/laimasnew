import Link from 'next/link'
import type { Locale } from '../i18n/locales'
import type { Messages } from '../i18n/getMessages'
import { Logo } from './Logo'

type Props = {
  locale: Locale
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
  phone: string
  email: string
  address: string
  messages: Messages
}

export function Footer({ locale, navLabels, phone, email, address, messages }: Props) {
  const links = [
    { href: `/${locale}`, label: navLabels.home },
    { href: `/${locale}/specialisti`, label: navLabels.services },
    { href: `/${locale}/psihologi`, label: navLabels.psychologists },
    { href: `/${locale}/smilsu-terapija`, label: navLabels.sandTherapy },
    { href: `/${locale}/montesori-skolina`, label: navLabels.montessori },
    { href: `/${locale}/specialais-pedagogs`, label: navLabels.specialEducation },
    { href: `/${locale}/cenas`, label: navLabels.pricing },
    { href: `/${locale}#kontakti`, label: navLabels.contact },
  ]

  return (
    <footer className="bg-pine-900 text-linen-100 pt-16 pb-12 border-t border-pine-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-pine-800/80">
          <div className="md:col-span-5 space-y-4">
            <Logo variant="dark" tagline={messages.nav.tagline} />
            <p className="text-xs text-linen-200/80 leading-relaxed max-w-sm">{messages.footer.tagline}</p>
          </div>
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-widest text-linen-300">{messages.footer.sections}</h4>
            <ul className="space-y-2 text-xs text-linen-200/80">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-widest text-linen-300">{messages.footer.contacts}</h4>
            <p className="text-xs text-linen-200/80">{phone}</p>
            <p className="text-xs text-linen-200/80">{email}</p>
            <p className="text-xs text-linen-200/80">{address}</p>
          </div>
        </div>
        <div className="pt-8 text-xs text-linen-300/70">
          <p>{messages.footer.copyright}</p>
        </div>
      </div>
    </footer>
  )
}
