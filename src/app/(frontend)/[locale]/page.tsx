import Link from 'next/link'
import { isLocale, type Locale } from '../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../lib/payload'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function HomePage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const payload = await getPayloadClient()
  const homePage = await payload.findGlobal({ slug: 'home-page', locale })

  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:py-24 bg-gradient-to-b from-linen-100 to-linen-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pine-100/70 border border-pine-200 text-pine-800 text-xs font-semibold uppercase tracking-wider">
              {homePage.eyebrow}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-pine-900 leading-tight text-balance">
              {homePage.heading}
            </h1>
            <div className="p-6 rounded-2xl bg-white/80 backdrop-blur-sm border border-linen-200 shadow-soft">
              <p className="text-base sm:text-lg text-charcoal/90 leading-relaxed">{homePage.introText}</p>
              {homePage.secondaryText && (
                <p className="mt-3 text-sm sm:text-base text-charcoal/80 leading-relaxed">{homePage.secondaryText}</p>
              )}
            </div>
            <div className="pt-2 flex flex-wrap gap-4 items-center">
              <Link href={`/${locale}/pakalpojumi`} className="px-7 py-3.5 rounded-xl bg-pine-800 hover:bg-pine-700 text-white font-semibold text-sm shadow-md transition-all">
                {homePage.primaryCtaLabel}
              </Link>
              <Link href={`/${locale}/par-mums#filozofija`} className="px-7 py-3.5 rounded-xl bg-white border border-pine-200 text-pine-800 font-semibold text-sm hover:bg-pine-50 transition-all">
                {homePage.secondaryCtaLabel}
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md bg-white rounded-3xl p-8 shadow-hover border border-linen-200">
              <div className="grid grid-cols-2 gap-4">
                {homePage.stats?.map((stat, index) => (
                  <div key={index} className="p-4 rounded-xl bg-linen-100/60 border border-linen-200 text-center">
                    <span className="block font-serif text-3xl font-bold text-pine-800">{stat.value}</span>
                    <span className="text-xs text-charcoal/70 font-medium">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
