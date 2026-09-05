import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../../lib/payload'
import { getMessages } from '../../../../i18n/getMessages'
import { PricingTable } from '../../../../components/PricingTable'
import { BookingForm } from '../../../../components/BookingForm'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function ContactPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const messages = getMessages(locale)
  const payload = await getPayloadClient()

  const contactPage = await payload.findGlobal({ slug: 'contact-page', locale })
  const { docs: pricingItems } = await payload.find({
    collection: 'pricing-items',
    locale,
    sort: 'order',
    limit: 100,
  })
  const { docs: services } = await payload.find({
    collection: 'services',
    locale,
    sort: 'order',
    limit: 100,
  })

  return (
    <section id="pieteikt" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-linen-100 rounded-3xl p-8 sm:p-12 border border-linen-200 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs uppercase tracking-widest text-terracotta-600 font-bold">{contactPage.eyebrow}</span>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900">{contactPage.heading}</h1>
              <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">{contactPage.introText}</p>
              <div className="p-4 rounded-xl bg-white/70 border border-linen-200 mt-6">
                <p className="text-xs text-charcoal/70 mb-3">{contactPage.pricingPolicyText}</p>
                <PricingTable
                  items={pricingItems.map((item) => ({
                    id: String(item.id),
                    label: item.label,
                    price: item.price,
                    unitLabel: item.unitLabel ?? undefined,
                  }))}
                />
              </div>
            </div>
            <div className="lg:col-span-6 bg-white p-7 sm:p-9 rounded-2xl border border-linen-200 shadow-soft">
              <BookingForm
                services={services.map((service) => ({ id: String(service.id), title: service.title }))}
                messages={messages.bookingForm}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
