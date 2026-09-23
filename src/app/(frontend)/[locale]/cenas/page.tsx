import type { Metadata } from 'next'
import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../../lib/payload'
import { getMessages } from '../../../../i18n/getMessages'
import { PricingTable } from '../../../../components/PricingTable'
import { buildSocialMetadata } from '../../../../lib/seo'
import { SITE_URL } from '../../../../lib/site'

type Props = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const payload = await getPayloadClient()
  const pricingPage = await payload.findGlobal({ slug: 'pricing-page', locale })

  return {
    title: pricingPage.heading,
    description: pricingPage.introText,
    ...buildSocialMetadata(pricingPage.heading, pricingPage.introText, '/cenas'),
    alternates: { canonical: `${SITE_URL}/cenas` },
  }
}

export default async function PricingPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale
  const messages = getMessages(locale)

  const payload = await getPayloadClient()
  const [pricingPage, { docs: pricingItems }] = await Promise.all([
    payload.findGlobal({ slug: 'pricing-page', locale }),
    payload.find({ collection: 'pricing-items', locale, sort: 'order', limit: 100 }),
  ])

  return (
    <section className="py-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-widest text-terracotta-700 font-bold">{pricingPage.eyebrow}</span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900 mt-2">{pricingPage.heading}</h1>
          <p className="mt-4 text-charcoal/70 text-sm sm:text-base">{pricingPage.introText}</p>
        </div>
        <div className="p-6 sm:p-8 rounded-2xl bg-linen-50 border border-linen-200">
          <PricingTable
            startingAtLabel={messages.pricing.startingAt}
            items={pricingItems.map((item) => ({
              id: String(item.id),
              label: item.label,
              price: item.price,
              unitLabel: item.unitLabel ?? undefined,
            }))}
          />
        </div>
      </div>
    </section>
  )
}
