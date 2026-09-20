import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { Cinzel, EB_Garamond, Plus_Jakarta_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { isLocale, type Locale } from '../../../i18n/locales'
import { getMessages } from '../../../i18n/getMessages'
import { getPayloadClient } from '../../../lib/payload'
import { whatsappLink } from '../../../lib/links'
import { SITE_URL } from '../../../lib/site'
import { buildSocialMetadata } from '../../../lib/seo'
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
  const title = `LAIMAS — ${messages.nav.tagline}`
  const description = messages.footer.tagline

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      template: `%s — LAIMAS`,
      default: title,
    },
    description,
    ...buildSocialMetadata(title, description),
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
    speechTherapy: siteSettings.navLabels.speechTherapy ?? '',
    gallery: siteSettings.navLabels.gallery ?? '',
    pricing: siteSettings.navLabels.pricing ?? '',
    contact: siteSettings.navLabels.contact,
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'LAIMAS',
    description: messages.footer.tagline,
    url: SITE_URL,
    telephone: siteSettings.phone,
    email: siteSettings.email,
    address: siteSettings.address,
    logo: `${SITE_URL}/logo.png`,
    image: `${SITE_URL}/logo.png`,
    sameAs: [whatsappLink(siteSettings.phone)],
    // Reinforces relevance for neighborhood-specific searches (e.g. "psihologs
    // āgenskalnā") without changing any visible page copy.
    areaServed: ['Āgenskalns', 'Pārdaugava', 'Rīga'],
  }

  return (
    <html lang={locale} className={`${cinzel.variable} ${ebGaramond.variable} ${plusJakartaSans.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <TopUtilityBar
          phone={siteSettings.phone}
          email={siteSettings.email}
          hoursLabel={siteSettings.hoursLabel}
          locationLabel={messages.topBar.location}
        />
        <Nav
          navLabels={navLabels}
          messages={messages}
        />
        <main>{children}</main>
        <Footer
          navLabels={navLabels}
          phone={siteSettings.phone}
          email={siteSettings.email}
          address={siteSettings.address}
          messages={messages}
        />
        <Analytics />
      </body>
    </html>
  )
}
