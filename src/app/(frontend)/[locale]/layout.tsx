import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { Cinzel, EB_Garamond, Plus_Jakarta_Sans } from 'next/font/google'
import { GoogleAnalytics } from '@next/third-parties/google'
import { isLocale, type Locale } from '../../../i18n/locales'
import { getMessages } from '../../../i18n/getMessages'
import { getPayloadClient } from '../../../lib/payload'
import { TopUtilityBar } from '../../../components/TopUtilityBar'
import { Nav } from '../../../components/Nav'
import { Footer } from '../../../components/Footer'
import '../globals.css'

const cinzel = Cinzel({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700', '800'],
  variable: '--font-cinzel',
  display: 'swap',
})

const ebGaramond = EB_Garamond({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-eb-garamond',
  display: 'swap',
})

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
})

type Props = {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const messages = getMessages(locale)

  return {
    title: {
      template: `%s — LAIMAS`,
      default: `LAIMAS — ${messages.nav.tagline}`,
    },
    description: messages.footer.tagline,
  }
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const messages = getMessages(locale)
  const payload = await getPayloadClient()
  const siteSettings = await payload.findGlobal({ slug: 'site-settings', locale })
  const navLabels = {
    home: siteSettings.navLabels.home,
    services: siteSettings.navLabels.services,
    psychologists: siteSettings.navLabels.psychologists ?? '',
    sandTherapy: siteSettings.navLabels.sandTherapy ?? '',
    montessori: siteSettings.navLabels.montessori ?? '',
    specialEducation: siteSettings.navLabels.specialEducation ?? '',
    pricing: siteSettings.navLabels.pricing ?? '',
    contact: siteSettings.navLabels.contact,
  }

  return (
    <html lang={locale} className={`${cinzel.variable} ${ebGaramond.variable} ${plusJakartaSans.variable}`}>
      <body>
        <TopUtilityBar
          phone={siteSettings.phone}
          email={siteSettings.email}
          hoursLabel={siteSettings.hoursLabel}
          locationLabel={messages.topBar.location}
        />
        <Nav
          locale={locale}
          navLabels={navLabels}
          messages={messages}
        />
        <main>{children}</main>
        <Footer
          locale={locale}
          navLabels={navLabels}
          phone={siteSettings.phone}
          email={siteSettings.email}
          address={siteSettings.address}
          messages={messages}
        />
      </body>
      {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
    </html>
  )
}
