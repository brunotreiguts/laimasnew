'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Locale } from '../i18n/locales'
import type { Messages } from '../i18n/getMessages'
import { Logo } from './Logo'
import { WhatsAppIcon } from './WhatsAppIcon'
import { whatsappLink, mapsLink } from '../lib/links'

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
  const pathname = usePathname()
  const homeHref = `/${locale}`
  const isHome = pathname === homeHref

  const links = [
    { href: homeHref, label: navLabels.home },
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
                  <Link
                    href={link.href}
                    onClick={(e) => {
                      if (link.href === homeHref && isHome) {
                        e.preventDefault()
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-widest text-linen-300">{messages.footer.contacts}</h4>
            <div className="flex items-center gap-2">
              <a href={`tel:${phone.replace(/\s+/g, '')}`} className="text-xs text-linen-200/80 hover:text-white transition-colors">
                {phone}
              </a>
              <a
                href={whatsappLink(phone)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="text-[#25D366] hover:opacity-80 transition-opacity shrink-0"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
              </a>
            </div>
            <a href={`mailto:${email}`} className="block text-xs text-linen-200/80 hover:text-white transition-colors">
              {email}
            </a>
            <a
              href={mapsLink(address)}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-xs text-linen-200/80 hover:text-white transition-colors"
            >
              {address}
            </a>
          </div>
        </div>
        <div className="pt-8 text-xs text-linen-300/70">
          <p>{messages.footer.copyright}</p>
        </div>
      </div>
    </footer>
  )
}
