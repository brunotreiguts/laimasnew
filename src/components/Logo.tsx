import Image from 'next/image'

type Props = {
  variant?: 'light' | 'dark'
  tagline: string
  className?: string
  taglineClassName?: string
}

const palettes = {
  light: {
    src: '/logo-mark.png',
    tagline: '#3D6643',
  },
  dark: {
    src: '/logo-mark-light.png',
    tagline: '#A4C8A6',
  },
} as const

export function Logo({ variant = 'light', tagline, className, taglineClassName }: Props) {
  const c = palettes[variant]

  return (
    <span className={`group flex flex-col items-start gap-1 ${className ?? ''}`}>
      {/* Pre-sized PNG served as-is: the optimizer's WEBP of this line art is ~10x larger than the PNG. */}
      <Image
        src={c.src}
        alt="LAIMAS"
        width={264}
        height={121}
        unoptimized
        priority={variant === 'light'}
        className="h-10 sm:h-12 w-auto shrink-0 transition-transform group-hover:scale-105 duration-200"
      />
      <span
        className={`font-brand-sub text-[9px] sm:text-[10px] font-bold tracking-[0.14em] uppercase leading-none ${taglineClassName ?? ''}`}
        style={{ color: c.tagline }}
      >
        {tagline}
      </span>
    </span>
  )
}
