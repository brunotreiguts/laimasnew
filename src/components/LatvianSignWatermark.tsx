import { SymbolIcon } from './PhilosophySymbol'

type Props = {
  variant: 'zime' | 'slotina'
  className?: string
}

// Decorative background use of the Laimas zīme / Laimas slotiņa marks that
// already appear (at normal size, full opacity) in the philosophy section —
// reused here as a large, faint brand watermark rather than a generic motif.
export function LatvianSignWatermark({ variant, className = '' }: Props) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute text-pine-900/5 ${className}`}>
      <SymbolIcon variant={variant} imgClassName="opacity-5" />
    </div>
  )
}
