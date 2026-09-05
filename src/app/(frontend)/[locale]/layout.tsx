import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { isLocale, type Locale } from '../../../i18n/locales'
import { getMessages } from '../../../i18n/getMessages'
import { getPayloadClient } from '../../../lib/payload'
import { TopUtilityBar } from '../../../components/TopUtilityBar'
import { Nav } from '../../../components/Nav'
import { Footer } from '../../../components/Footer'
import '../globals.css'

type Props = {
  children: ReactNode
  params: Promise<{ locale: string }>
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
    <html lang={locale}>
      <body>
        <TopUtilityBar
          phone={siteSettings.phone}
          email={siteSettings.email}
          hoursLabel={siteSettings.hoursLabel}
          locationLabel={messages.topBar.location}
        />
        <Nav
          locale={locale}
          logoLabel="LAIMAS"
          navLabels={navLabels}
          messages={messages}
        />
        {children}
        <Footer
          locale={locale}
          logoLabel="LAIMAS"
          navLabels={navLabels}
          phone={siteSettings.phone}
          email={siteSettings.email}
          address={siteSettings.address}
          messages={messages}
        />
      </body>
    </html>
  )
}
