import Image from 'next/image'

type Props = {
  variant: 'zime' | 'slotina'
  name: string
  subtitle: string
  description: string
}

// Pre-sized, palette-compressed PNGs served as-is (`unoptimized`): the
// optimizer's WEBP of this line art is 5-17x larger than the PNG.
const symbolAssets = {
  zime: { src: '/laimas-zime.png', width: 640, height: 639 },
  slotina: { src: '/laimas-slotina.png', width: 800, height: 287 },
} as const

export function SymbolIcon({
  variant,
  alt = '',
  imgClassName = '',
}: {
  variant: Props['variant']
  alt?: string
  imgClassName?: string
}) {
  const asset = symbolAssets[variant]
  return (
    <Image
      src={asset.src}
      alt={alt}
      width={asset.width}
      height={asset.height}
      unoptimized
      className={`w-full h-full object-contain ${imgClassName}`}
    />
  )
}

export function PhilosophySymbol({ variant, name, subtitle, description }: Props) {
  return (
    <div className="bg-white rounded-2xl p-7 border border-linen-200 shadow-soft flex flex-col items-center text-center">
      <div className="w-24 h-16 flex items-center justify-center text-pine-800 mb-4">
        <SymbolIcon variant={variant} alt={name} />
      </div>
      <h3 className="text-xl font-serif font-bold text-pine-900">{name}</h3>
      <p className="text-xs uppercase font-semibold tracking-wider text-terracotta-700 mt-1">{subtitle}</p>
      <p className="text-sm text-charcoal/75 mt-3 leading-relaxed">{description}</p>
    </div>
  )
}
