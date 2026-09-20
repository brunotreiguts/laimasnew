'use client'

import { useState, type MouseEvent } from 'react'
import Link from 'next/link'
import type { Messages } from '../i18n/getMessages'
import { Logo } from './Logo'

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
  }
  messages: Messages
}

export function Nav({ navLabels, messages }: Props) {
  const [isOpen, setIsOpen] = useState(false)

  const links = [
    { href: '/specialisti', label: navLabels.services },
    { href: '/psihologi', label: navLabels.psychologists },
    { href: '/smilsu-terapija', label: navLabels.sandTherapy },
    { href: '/montesori-skolina', label: navLabels.montessori },
    { href: '/specialais-pedagogs', label: navLabels.specialEducation },
    { href: '/logopedi', label: navLabels.speechTherapy },
    { href: '/galerija', label: navLabels.gallery },
    { href: '/cenas', label: navLabels.pricing },
  ]

  // A same-page "/#kontakti" link only auto-scrolls the first time — once the
  // URL already ends in that hash, clicking it again doesn't fire a
  // hash-change event, so nothing re-scrolls even after scrolling away.
  // Scroll manually whenever we're already on the home page.
  function handleContactClick(event: MouseEvent<HTMLAnchorElement>) {
    if (window.location.pathname === '/') {
      event.preventDefault()
      document.getElementById('kontakti')?.scrollIntoView({ behavior: 'smooth' })
      window.history.replaceState(null, '', '/#kontakti')
    }
    setIsOpen(false)
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-linen-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-[14px]">
        <div className="flex items-center justify-between h-24">
          <Link href="/" onClick={() => setIsOpen(false)}>
            <Logo variant="light" tagline={messages.nav.tagline} taglineClassName="translate-y-[1px]" />
          </Link>
          <div className="hidden xl:flex flex-1 items-center justify-evenly px-8 text-sm font-medium text-charcoal/80 translate-y-[26px]">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-pine-800 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="hidden xl:flex items-center gap-3">
            <Link
              href="/#kontakti"
              onClick={handleContactClick}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-pine-800 hover:bg-pine-700 shadow-md transition-all translate-y-[26px]"
            >
              {messages.nav.cta}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-label={messages.nav.menu}
            aria-expanded={isOpen}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-pine-800 hover:bg-pine-100/70 transition-colors"
          >
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {isOpen ? (
                <path d="M6 6 L18 18 M18 6 L6 18" />
              ) : (
                <path d="M4 7 L20 7 M4 12 L20 12 M4 17 L20 17" />
              )}
            </svg>
          </button>
        </div>

        {isOpen && (
          <div className="xl:hidden pb-6 flex flex-col gap-1 text-sm font-medium text-charcoal/80">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="py-2.5 border-b border-linen-200 hover:text-pine-800 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center gap-3 pt-4">
              <Link
                href="/#kontakti"
                onClick={handleContactClick}
                className="inline-flex items-center justify-center flex-1 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-pine-800 hover:bg-pine-700 shadow-md transition-all"
              >
                {messages.nav.cta}
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
