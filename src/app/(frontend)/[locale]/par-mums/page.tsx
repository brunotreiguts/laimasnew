import { isLocale, type Locale } from '../../../../i18n/locales'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '../../../../lib/payload'
import { PhilosophySymbol } from '../../../../components/PhilosophySymbol'

type Props = {
  params: Promise<{ locale: string }>
}

const variants: Array<'zime' | 'slotina'> = ['zime', 'slotina']

export default async function AboutPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale

  const payload = await getPayloadClient()
  const aboutPage = await payload.findGlobal({ slug: 'about-page', locale })

  return (
    <>
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-pine-900">{aboutPage.heading}</h1>
          <p className="mt-4 text-charcoal/80 text-sm sm:text-base leading-relaxed">{aboutPage.introText}</p>
        </div>
      </section>
      <section id="filozofija" className="py-20 bg-linen-100/70 border-y border-linen-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-14">
            <span className="inline-block text-xs uppercase tracking-widest text-pine-700 font-bold bg-white px-3 py-1 rounded-full border border-linen-300/60 shadow-sm">
              {aboutPage.philosophyEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-pine-900 leading-snug">
              {aboutPage.philosophyQuote}
            </h2>
            <p className="max-w-3xl mx-auto text-charcoal/80 text-sm sm:text-base leading-relaxed text-balance pt-2">
              {aboutPage.philosophyIntro}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {aboutPage.philosophySymbols?.map((symbol, index) => (
              <PhilosophySymbol
                key={index}
                variant={variants[index] ?? 'zime'}
                name={symbol.name}
                subtitle={symbol.subtitle}
                description={symbol.description}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
