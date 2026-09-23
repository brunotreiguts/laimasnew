import type { Metadata } from 'next'
import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../../lib/payload'
import { getMessages } from '../../../../i18n/getMessages'
import { GalleryStrip } from '../../../../components/GalleryStrip'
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
  const galleryPage = await payload.findGlobal({ slug: 'gallery-page', locale })

  return {
    title: galleryPage.heading,
    description: galleryPage.introText ?? undefined,
    ...buildSocialMetadata(galleryPage.heading, galleryPage.introText ?? galleryPage.heading, '/galerija'),
    alternates: { canonical: `${SITE_URL}/galerija` },
  }
}

export default async function GalerijaPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const messages = getMessages(locale)
  const payload = await getPayloadClient()
  const galleryPage = await payload.findGlobal({ slug: 'gallery-page', locale, depth: 1 })

  const images = (galleryPage.images ?? []).flatMap((row) => {
    const media = typeof row.image === 'object' ? row.image : null
    const thumbUrl = mediaSizeUrl(media, 'gallery')
    if (!thumbUrl || !media?.url) return []
    return [{ thumbUrl, fullUrl: media.url, alt: media.alt ?? galleryPage.heading, caption: row.caption ?? undefined }]
  })

  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-widest text-terracotta-700 font-bold">{galleryPage.eyebrow}</span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900 mt-2">{galleryPage.heading}</h1>
          {galleryPage.introText && <p className="mt-4 text-charcoal/70 text-sm sm:text-base">{galleryPage.introText}</p>}
        </div>

        {images.length > 0 ? (
          <GalleryStrip
            images={images}
            closeLabel={messages.gallery.close}
            prevLabel={messages.gallery.previous}
            nextLabel={messages.gallery.next}
          />
        ) : (
          <p className="text-center text-charcoal/60 text-sm">{'—'}</p>
        )}
      </div>
    </section>
  )
}
