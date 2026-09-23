import type { Metadata } from 'next'
import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../../lib/payload'
import { SpecialistCard } from '../../../../components/SpecialistCard'
import { buildSocialMetadata } from '../../../../lib/seo'
import { mediaSizeUrl } from '../../../../lib/media'
import { SITE_URL } from '../../../../lib/site'

type Props = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const payload = await getPayloadClient()
  const specialistsPage = await payload.findGlobal({ slug: 'specialists-page', locale })

  return {
    title: specialistsPage.heading,
    description: specialistsPage.introText,
    ...buildSocialMetadata(specialistsPage.heading, specialistsPage.introText, '/specialisti'),
    alternates: { canonical: `${SITE_URL}/specialisti` },
  }
}

export default async function SpecialistsPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const payload = await getPayloadClient()
  const [specialistsPage, { docs: specialists }] = await Promise.all([
    payload.findGlobal({ slug: 'specialists-page', locale }),
    payload.find({ collection: 'specialists', locale, sort: 'order', limit: 100, depth: 1 }),
  ])

  return (
    <section className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-widest text-terracotta-700 font-bold">{specialistsPage.eyebrow}</span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900 mt-2">{specialistsPage.heading}</h1>
          <p className="mt-4 text-charcoal/70 text-sm sm:text-base">{specialistsPage.introText}</p>
        </div>
        <div className="space-y-6">
          {specialists.map((specialist) => {
            const image = typeof specialist.image === 'object' ? specialist.image : null
            return (
              <SpecialistCard
                key={specialist.id}
                imageUrl={mediaSizeUrl(image, 'thumbnail')}
                imageAlt={image?.alt ?? `${specialist.firstName} ${specialist.lastName}`}
                firstName={specialist.firstName}
                lastName={specialist.lastName}
                phone={specialist.phone ?? undefined}
                email={specialist.email ?? undefined}
                description={specialist.description}
              />
            )
          })}
        </div>
      </div>
    </section>
  )
}
