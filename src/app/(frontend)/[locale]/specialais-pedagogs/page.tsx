import type { Metadata } from 'next'
import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { ServiceDetailContent, getServiceByIcon } from '../../../../components/ServiceDetailPage'
import { buildSocialMetadata } from '../../../../lib/seo'

type Props = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const service = await getServiceByIcon(locale, 'special-ed')
  if (!service) return {}

  return { title: service.title, description: service.description, ...buildSocialMetadata(service.title, service.description) }
}

export default async function SpecialaisPedagogsPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  return <ServiceDetailContent locale={locale} icon="special-ed" />
}
