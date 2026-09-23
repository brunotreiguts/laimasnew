import Image from 'next/image'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../lib/payload'
import { mediaSizeUrl } from '../lib/media'
import type { Locale } from '../i18n/locales'
import type { Service } from '../payload-types'

type Props = {
  locale: Locale
  icon: Service['icon']
}

// Shared by generateMetadata and the page component (via the four
// icon-specific routes) so switching locale/icon doesn't re-run the same
// Payload query twice per request.
export const getServiceByIcon = cache(async (locale: Locale, icon: Service['icon']) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'services',
    locale,
    where: { icon: { equals: icon } },
    limit: 1,
  })
  return docs[0]
})

export async function ServiceDetailContent({ locale, icon }: Props) {
  const payload = await getPayloadClient()
  const [service, { docs: specialists }] = await Promise.all([
    getServiceByIcon(locale, icon),
    payload.find({
      collection: 'specialists',
      locale,
      where: { sections: { contains: icon } },
      sort: 'order',
      limit: 50,
      depth: 1,
    }),
  ])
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
              <span className="text-sm text-charcoal/70">{service.durationLabel}</span>
            )}
          </div>
        )}
        {service.pageContent && (
          <div className="mt-8 pt-8 border-t border-linen-200 text-base text-charcoal/80 leading-relaxed whitespace-pre-line">
            {service.pageContent}
          </div>
        )}
        {specialists.length > 0 && (
          <div className="mt-12 pt-8 border-t border-linen-200">
            <div className="flex flex-wrap gap-6">
              {specialists.map((specialist) => {
                const image = typeof specialist.image === 'object' ? specialist.image : null
                const imageUrl = mediaSizeUrl(image, 'thumbnail')
                return (
                  <div key={specialist.id} className="flex items-center gap-4">
                    <div className="relative w-16 h-16 rounded-full overflow-hidden bg-linen-200 border border-linen-200 shrink-0">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={image?.alt ?? `${specialist.firstName} ${specialist.lastName}`}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-pine-800/40 text-lg font-sans">
                          {specialist.firstName[0]}
                          {specialist.lastName[0]}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-serif font-bold text-pine-900">
                        {specialist.firstName} {specialist.lastName}
                      </p>
                      {specialist.phone && (
                        <a
                          href={`tel:${specialist.phone.replace(/\s+/g, '')}`}
                          className="text-sm text-charcoal/70 hover:text-pine-800"
                        >
                          {specialist.phone}
                        </a>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
