type Props = {
  variant: 'zime' | 'slotina'
  name: string
  subtitle: string
  description: string
}

export function SymbolIcon({ variant }: { variant: Props['variant'] }) {
  if (variant === 'zime') {
    return (
      <svg className="w-full h-full" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" viewBox="0 0 100 60">
        <path d="M15 15 L50 45 L85 15" />
        <path d="M25 15 L50 38 L75 15" />
        <path d="M35 15 L50 31 L65 15" />
      </svg>
    )
  }
  return (
    <svg className="w-full h-full" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4.5" viewBox="0 0 140 60">
      <line strokeWidth="4" x1="10" x2="130" y1="30" y2="30" />
      <line x1="20" x2="35" y1="12" y2="30" />
      <line x1="20" x2="35" y1="48" y2="30" />
      <line x1="38" x2="53" y1="12" y2="30" />
      <line x1="38" x2="53" y1="48" y2="30" />
      <line strokeWidth="4" x1="65" x2="65" y1="10" y2="50" />
      <line strokeWidth="4" x1="75" x2="75" y1="10" y2="50" />
      <line x1="102" x2="87" y1="12" y2="30" />
      <line x1="102" x2="87" y1="48" y2="30" />
      <line x1="120" x2="105" y1="12" y2="30" />
      <line x1="120" x2="105" y1="48" y2="30" />
    </svg>
  )
}

export function PhilosophySymbol({ variant, name, subtitle, description }: Props) {
  return (
    <div className="bg-white rounded-2xl p-7 border border-linen-200 shadow-soft flex flex-col items-center text-center">
      <div className="w-24 h-16 flex items-center justify-center text-pine-800 mb-4">
        <SymbolIcon variant={variant} />
      </div>
      <h3 className="text-xl font-serif font-bold text-pine-900">{name}</h3>
      <p className="text-xs uppercase font-semibold tracking-wider text-terracotta-700 mt-1">{subtitle}</p>
      <p className="text-sm text-charcoal/75 mt-3 leading-relaxed">{description}</p>
    </div>
  )
}
