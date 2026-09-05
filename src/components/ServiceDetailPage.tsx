import { notFound } from 'next/navigation'
import { getPayloadClient } from '../lib/payload'
import type { Locale } from '../i18n/locales'
import type { Service } from '../payload-types'

type Props = {
  locale: Locale
  icon: Service['icon']
}

export async function ServiceDetailContent({ locale, icon }: Props) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'services',
    locale,
    where: { icon: { equals: icon } },
    limit: 1,
  })
  const service = docs[0]
  if (!service) notFound()

  return (
    <section className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900">{service.title}</h1>
        <p className="mt-4 text-base sm:text-lg text-charcoal/80 leading-relaxed">{service.description}</p>
        {(service.formatLabel || service.durationLabel) && (
          <div className="mt-4 flex items-center gap-4">
            {service.formatLabel && (
              <span className="text-sm font-semibold text-pine-800">{service.formatLabel}</span>
            )}
            {service.durationLabel && (
              <span className="text-sm text-charcoal/50">{service.durationLabel}</span>
            )}
          </div>
        )}
        {service.pageContent && (
          <div className="mt-8 pt-8 border-t border-linen-200 text-base text-charcoal/80 leading-relaxed whitespace-pre-line">
            {service.pageContent}
          </div>
        )}
      </div>
    </section>
  )
}
