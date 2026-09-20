import type { Metadata } from 'next'
import { isLocale, type Locale } from '../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../lib/payload'
import { getMessages } from '../../../i18n/getMessages'
import { ServiceCard } from '../../../components/ServiceCard'
import { PhilosophySymbol } from '../../../components/PhilosophySymbol'
import { BookingForm } from '../../../components/BookingForm'
import { WhatsAppIcon } from '../../../components/WhatsAppIcon'
import { WazeIcon } from '../../../components/WazeIcon'
import { LatvianSignWatermark } from '../../../components/LatvianSignWatermark'
import { whatsappLink, mapsLink, wazeLink } from '../../../lib/links'
import { SITE_URL } from '../../../lib/site'

const MAP_ADDRESS = 'Meža iela 4, Rīga, LV-1046'

type Props = {
  params: Promise<{ locale: string }>
}

export function generateMetadata(): Metadata {
  return { alternates: { canonical: SITE_URL } }
}

const philosophyVariants: Array<'zime' | 'slotina'> = ['zime', 'slotina']

const servicePagePathByIcon: Partial<Record<string, string>> = {
  psychology: 'psihologi',
  sand: 'smilsu-terapija',
  montessori: 'montesori-skolina',
  'special-ed': 'specialais-pedagogs',
  'speech-therapy': 'logopedi',
}

export default async function HomePage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const messages = getMessages(locale)
  const payload = await getPayloadClient()

  const [homePage, servicesPage, aboutPage, contactPage, siteSettings, { docs: services }] =
    await Promise.all([
      payload.findGlobal({ slug: 'home-page', locale }),
      payload.findGlobal({ slug: 'services-page', locale }),
      payload.findGlobal({ slug: 'about-page', locale }),
      payload.findGlobal({ slug: 'contact-page', locale }),
      payload.findGlobal({ slug: 'site-settings', locale }),
      payload.find({ collection: 'services', locale, sort: 'order', limit: 100 }),
    ])

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(MAP_ADDRESS)}&output=embed`

  return (
    <>
      <section className="relative overflow-hidden pt-12 pb-20 md:py-24 bg-gradient-to-b from-linen-100 to-linen-50">
        <LatvianSignWatermark variant="zime" className="-right-16 -top-16 w-1/2 aspect-[5/3]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center lg:items-end">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pine-100/70 border border-pine-200 text-pine-800 text-xs font-semibold uppercase tracking-wider">
                {homePage.eyebrow}
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-pine-900 leading-tight text-balance">
                {homePage.heading}
              </h1>
              <div className="p-6 rounded-2xl bg-white/80 backdrop-blur-sm border border-linen-200 shadow-soft">
                <p className="text-sm sm:text-base text-charcoal/90 leading-relaxed">{homePage.introText}</p>
                {homePage.secondaryText && (
                  <p className="mt-3 text-sm sm:text-base text-charcoal/80 leading-relaxed">{homePage.secondaryText}</p>
                )}
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md bg-white rounded-3xl p-8 shadow-hover border border-linen-200">
                <div className="grid grid-cols-2 gap-4">
                  {homePage.stats?.map((stat, index) => {
                    // A long single word (e.g. "Speciālisti") has no space to
                    // wrap at, and Safari renders it noticeably wider than
                    // Chrome at the same font size — enough to overflow the
                    // card. Give long values less padding and a smaller size
                    // so there's enough slack to still fit on one line even
                    // if a browser renders it wider than Chrome does here.
                    const isLongValue = stat.value.length > 9
                    return (
                      <div
                        key={index}
                        className={`py-4 rounded-xl bg-linen-100/60 border border-linen-200 text-center ${isLongValue ? 'px-1' : 'px-4'}`}
                      >
                        <span
                          className={`block whitespace-nowrap font-serif font-bold text-pine-800 ${isLongValue ? 'text-2xl' : 'text-3xl'}`}
                        >
                          {stat.value}
                        </span>
                        <span className="text-xs text-charcoal/70 font-medium">{stat.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-terracotta-700 font-bold">{servicesPage.eyebrow}</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900 mt-2">{servicesPage.heading}</h2>
            <p className="mt-4 text-charcoal/70 text-sm sm:text-base">{servicesPage.introText}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => {
              const pagePath = servicePagePathByIcon[service.icon]
              return (
                <ServiceCard
                  key={service.id}
                  title={service.title}
                  description={service.description}
                  formatLabel={service.formatLabel ?? undefined}
                  durationLabel={service.durationLabel ?? undefined}
                  href={pagePath ? `/${pagePath}` : undefined}
                />
              )
            })}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden py-20 bg-linen-100/70 border-y border-linen-200">
        <LatvianSignWatermark variant="slotina" className="-left-20 -bottom-10 w-[28rem] h-[12rem] md:w-[40rem] md:h-[17rem]" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-pine-900">{aboutPage.heading}</h2>
            <p className="mt-4 text-charcoal/80 text-sm sm:text-base leading-relaxed">{aboutPage.introText}</p>
          </div>
          <div className="text-center space-y-4 mb-14">
            <span className="inline-block text-xs uppercase tracking-widest text-pine-700 font-bold bg-white px-3 py-1 rounded-full border border-linen-300/60 shadow-sm">
              {aboutPage.philosophyEyebrow}
            </span>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-pine-900 leading-snug">
              {aboutPage.philosophyQuote}
            </h3>
            <p className="max-w-3xl mx-auto text-charcoal/80 text-sm sm:text-base leading-relaxed text-balance pt-2">
              {aboutPage.philosophyIntro}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {aboutPage.philosophySymbols?.map((symbol, index) => (
              <PhilosophySymbol
                key={index}
                variant={philosophyVariants[index] ?? 'zime'}
                name={symbol.name}
                subtitle={symbol.subtitle}
                description={symbol.description}
              />
            ))}
          </div>
        </div>
      </section>

      <section id="kontakti" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-linen-100 rounded-3xl p-8 sm:p-12 border border-linen-200 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-6 space-y-6">
                <span className="text-xs uppercase tracking-widest text-terracotta-700 font-bold">{contactPage.eyebrow}</span>
                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900">{contactPage.heading}</h2>
                <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">{contactPage.introText}</p>

                <div className="p-4 rounded-xl bg-white/70 border border-linen-200 space-y-3 text-sm">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-pine-800">
                      {messages.contactSection.addressLabel}
                    </span>
                    <div className="flex items-center gap-2">
                      <a
                        href={mapsLink(MAP_ADDRESS)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-charcoal/80 hover:text-pine-800 transition-colors"
                      >
                        {siteSettings.address}
                      </a>
                      <a
                        href={wazeLink(MAP_ADDRESS)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Waze"
                        className="hover:opacity-80 transition-opacity shrink-0"
                      >
                        <WazeIcon className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-pine-800">
                      {messages.contactSection.phoneLabel}
                    </span>
                    <div className="flex items-center gap-2">
                      <a href={`tel:${siteSettings.phone.replace(/\s+/g, '')}`} className="text-charcoal/80 hover:text-pine-800">
                        {siteSettings.phone}
                      </a>
                      <a
                        href={whatsappLink(siteSettings.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="WhatsApp"
                        className="text-[#25D366] hover:opacity-80 transition-opacity shrink-0"
                      >
                        <WhatsAppIcon className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-pine-800">
                      {messages.contactSection.emailLabel}
                    </span>
                    <a href={`mailto:${siteSettings.email}`} className="text-charcoal/80 hover:text-pine-800">
                      {siteSettings.email}
                    </a>
                  </div>
                  {contactPage.directionsText && (
                    <div className="pt-2 border-t border-linen-200">
                      <span className="block text-xs font-semibold uppercase tracking-wide text-pine-800 mb-1">
                        {messages.contactSection.directionsLabel}
                      </span>
                      <p className="text-charcoal/70 whitespace-pre-line text-xs leading-relaxed">
                        {contactPage.directionsText}
                      </p>
                    </div>
                  )}
                </div>

                <div className="rounded-xl overflow-hidden border border-linen-200 shadow-soft">
                  <iframe
                    src={mapSrc}
                    title={messages.contactSection.mapTitle}
                    width="100%"
                    height="240"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 bg-white p-7 sm:p-9 rounded-2xl border border-linen-200 shadow-soft">
                <BookingForm
                  services={services.map((service) => ({ id: service.id, title: service.title }))}
                  messages={messages.bookingForm}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
