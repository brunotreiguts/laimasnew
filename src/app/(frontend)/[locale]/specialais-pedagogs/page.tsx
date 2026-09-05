import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { ServiceDetailContent } from '../../../../components/ServiceDetailPage'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function SpecialaisPedagogsPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  return <ServiceDetailContent locale={locale} icon="special-ed" />
}
