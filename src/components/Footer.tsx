'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Messages } from '../i18n/getMessages'
import { Logo } from './Logo'
import { WhatsAppIcon } from './WhatsAppIcon'
import { whatsappLink, mapsLink } from '../lib/links'

type Props = {
  navLabels: {
    home: string
    services: string
    psychologists: string
    sandTherapy: string
    montessori: string
    specialEducation: string
    speechTherapy: string
    gallery: string
    pricing: string
    contact: string
  }
  phone: string
  email: string
  address: string
  messages: Messages
}

export function Footer({ navLabels, phone, email, address, messages }: Props) {
  const pathname = usePathname()
  const homeHref = '/'
  const isHome = pathname === homeHref

  const links = [
    { href: homeHref, label: navLabels.home },
    { href: '/specialisti', label: navLabels.services },
    { href: '/psihologi', label: navLabels.psychologists },
    { href: '/smilsu-terapija', label: navLabels.sandTherapy },
    { href: '/montesori-skolina', label: navLabels.montessori },
    { href: '/specialais-pedagogs', label: navLabels.specialEducation },
    { href: '/logopedi', label: navLabels.speechTherapy },
    { href: '/galerija', label: navLabels.gallery },
    { href: '/cenas', label: navLabels.pricing },
    { href: '/#kontakti', label: navLabels.contact },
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
            <h2 className="text-xs uppercase font-bold tracking-widest text-linen-300">{messages.footer.sections}</h2>
            <ul className="space-y-2 text-xs text-linen-200/80">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={(e) => {
                      if (link.href === homeHref && isHome) {
                        e.preventDefault()
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      } else if (link.href === '/#kontakti' && isHome) {
                        // A same-page "/#kontakti" link only auto-scrolls the
                        // first time — once the URL already ends in that
                        // hash, clicking it again doesn't fire a hash-change
                        // event, so nothing re-scrolls. Scroll manually.
                        e.preventDefault()
                        document.getElementById('kontakti')?.scrollIntoView({ behavior: 'smooth' })
                        window.history.replaceState(null, '', '/#kontakti')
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
            <h2 className="text-xs uppercase font-bold tracking-widest text-linen-300">{messages.footer.contacts}</h2>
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
