import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../../lib/payload'
import { ServiceCard } from '../../../../components/ServiceCard'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function ServicesPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const payload = await getPayloadClient()
  const servicesPage = await payload.findGlobal({ slug: 'services-page', locale })
  const { docs: services } = await payload.find({
    collection: 'services',
    locale,
    sort: 'order',
    limit: 100,
  })

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-widest text-terracotta-600 font-bold">{servicesPage.eyebrow}</span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900 mt-2">{servicesPage.heading}</h1>
          <p className="mt-4 text-charcoal/70 text-sm sm:text-base">{servicesPage.introText}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              title={service.title}
              description={service.description}
              formatLabel={service.formatLabel ?? undefined}
              durationLabel={service.durationLabel ?? undefined}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
