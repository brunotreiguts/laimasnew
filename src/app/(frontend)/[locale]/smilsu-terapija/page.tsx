import type { Metadata } from 'next'
import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { ServiceDetailContent, getServiceByIcon } from '../../../../components/ServiceDetailPage'
import { buildSocialMetadata } from '../../../../lib/seo'
import { SITE_URL } from '../../../../lib/site'

type Props = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const service = await getServiceByIcon(locale, 'sand')
  if (!service) return {}

  return {
    title: service.title,
    description: service.description,
    ...buildSocialMetadata(service.title, service.description, '/smilsu-terapija'),
    alternates: { canonical: `${SITE_URL}/smilsu-terapija` },
  }
}

export default async function SmilsuTerapijaPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  return <ServiceDetailContent locale={locale} icon="sand" />
}
