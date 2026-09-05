import Link from 'next/link'
import type { Locale } from '../i18n/locales'
import type { Messages } from '../i18n/getMessages'

type Props = {
  locale: Locale
  logoLabel: string
  navLabels: {
    home: string
    about: string
    services: string
    contact: string
  }
  phone: string
  email: string
  address: string
  messages: Messages
}

export function Footer({ locale, logoLabel, navLabels, phone, email, address, messages }: Props) {
  return (
    <footer className="bg-pine-900 text-linen-100 pt-16 pb-12 border-t border-pine-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-pine-800/80">
          <div className="md:col-span-5 space-y-4">
            <span className="font-serif text-2xl font-bold tracking-wider text-white">{logoLabel}</span>
          </div>
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-widest text-linen-300">{messages.footer.sections}</h4>
            <ul className="space-y-2 text-xs text-linen-200/80">
              <li><Link href={`/${locale}`} className="hover:text-white transition-colors">{navLabels.home}</Link></li>
              <li><Link href={`/${locale}/par-mums`} className="hover:text-white transition-colors">{navLabels.about}</Link></li>
              <li><Link href={`/${locale}/pakalpojumi`} className="hover:text-white transition-colors">{navLabels.services}</Link></li>
              <li><Link href={`/${locale}/cenas-kontakti`} className="hover:text-white transition-colors">{navLabels.contact}</Link></li>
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
