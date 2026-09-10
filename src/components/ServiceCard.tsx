import Link from 'next/link'

type Props = {
  title: string
  description: string
  formatLabel?: string
  durationLabel?: string
  href?: string
}

function CardContent({ title, description, formatLabel, durationLabel }: Omit<Props, 'href'>) {
  return (
    <>
      <div>
        <div className="w-12 h-12 rounded-xl bg-white border border-linen-200 flex items-center justify-center text-pine-800 shadow-sm">
          <span className="w-3 h-3 rounded-full bg-pine-700" />
        </div>
        <h3 className="text-xl font-serif font-bold text-pine-900 mt-6">{title}</h3>
        <p className="text-sm text-charcoal/70 mt-3 leading-relaxed">{description}</p>
      </div>
      {(formatLabel || durationLabel) && (
        <div className="mt-6 pt-4 border-t border-linen-200 flex items-center justify-between">
          {formatLabel && <span className="text-xs font-semibold text-pine-800">{formatLabel}</span>}
          {durationLabel && <span className="text-xs text-charcoal/70">{durationLabel}</span>}
        </div>
      )}
    </>
  )
}

export function ServiceCard({ title, description, formatLabel, durationLabel, href }: Props) {
  const className =
    'p-8 rounded-2xl bg-linen-50 border border-linen-200 hover:border-pine-600/40 hover:shadow-hover transition-all duration-300 flex flex-col justify-between'

  if (href) {
    return (
      <Link href={href} className={className}>
        <CardContent title={title} description={description} formatLabel={formatLabel} durationLabel={durationLabel} />
      </Link>
    )
  }

  return (
    <article className={className}>
      <CardContent title={title} description={description} formatLabel={formatLabel} durationLabel={durationLabel} />
    </article>
  )
}
