import Image from 'next/image'

type Props = {
  variant?: 'light' | 'dark'
  tagline: string
  className?: string
}

const palettes = {
  light: {
    tagline: '#3D6643',
  },
  dark: {
    stroke: '#F1F8EE',
    rosetteCenter: '#D4AF37',
    rosettePetal: '#A4C8A6',
    treeTop: '#A4C8A6',
    treeMid: '#A4C8A6',
    treeBottom: '#88B28B',
    seed: '#E8C568',
    title: '#FFFFFF',
    tagline: '#A4C8A6',
  },
} as const

export function Logo({ variant = 'light', tagline, className }: Props) {
  if (variant === 'light') {
    return (
      <span className={`group flex items-center gap-3 sm:gap-4 ${className ?? ''}`}>
        <Image
          src="/logo-mark.png"
          alt="LAIMAS"
          width={863}
          height={395}
          priority
          className="h-10 sm:h-12 w-auto shrink-0 transition-transform group-hover:scale-105 duration-200"
        />
        <span
          className="font-brand-sub text-[9px] sm:text-[10px] font-bold tracking-[0.14em] uppercase leading-none"
          style={{ color: palettes.light.tagline }}
        >
          {tagline}
        </span>
      </span>
    )
  }

  const c = palettes.dark

  return (
    <span className={`group flex items-center gap-3 sm:gap-4 ${className ?? ''}`}>
      <svg
        viewBox="0 0 145 120"
        width="56"
        height="46"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 overflow-visible transition-transform group-hover:scale-105 duration-200"
        aria-hidden="true"
      >
        <path d="M 12 76 L 60 22 L 108 76" stroke={c.stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 46 22 L 34 8 M 74 22 L 86 8" stroke={c.stroke} strokeWidth="4" strokeLinecap="round" />
        <path d="M 22 72 L 22 104 L 98 104 L 98 72" stroke={c.stroke} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(60, 52)">
          <circle cx="0" cy="0" r="3.8" fill={c.rosetteCenter} />
          <ellipse cx="0" cy="-9.5" rx="2.6" ry="4.8" fill={c.rosetteCenter} />
          <ellipse cx="0" cy="9.5" rx="2.6" ry="4.8" fill={c.rosetteCenter} />
          <ellipse cx="-9.5" cy="0" rx="4.8" ry="2.6" fill={c.rosetteCenter} />
          <ellipse cx="9.5" cy="0" rx="4.8" ry="2.6" fill={c.rosetteCenter} />
          <ellipse cx="-6.7" cy="-6.7" rx="4.4" ry="2.4" transform="rotate(45 -6.7 -6.7)" fill={c.rosettePetal} />
          <ellipse cx="6.7" cy="-6.7" rx="4.4" ry="2.4" transform="rotate(-45 6.7 -6.7)" fill={c.rosettePetal} />
          <ellipse cx="-6.7" cy="6.7" rx="4.4" ry="2.4" transform="rotate(-45 -6.7 6.7)" fill={c.rosettePetal} />
          <ellipse cx="6.7" cy="6.7" rx="4.4" ry="2.4" transform="rotate(45 6.7 6.7)" fill={c.rosettePetal} />
        </g>
        <g transform="translate(116, 48)">
          <path d="M 9 56 L 9 4" stroke={c.stroke} strokeWidth="4" strokeLinecap="round" />
          <path d="M 9 18 C 0 16 -3 9 0 5 C 6 7 8 11 9 18 Z" fill={c.treeTop} />
          <path d="M 9 18 C 18 16 21 9 18 5 C 12 7 10 11 9 18 Z" fill={c.treeTop} />
          <path d="M 9 34 C -2 31 -7 22 -2 18 C 4 20 8 27 9 34 Z" fill={c.treeMid} />
          <path d="M 9 34 C 20 31 25 22 20 18 C 14 20 10 27 9 34 Z" fill={c.treeMid} />
          <path d="M 9 50 C -4 47 -9 35 -4 31 C 4 33 8 42 9 50 Z" fill={c.treeBottom} />
          <path d="M 9 50 C 22 47 27 35 22 31 C 14 33 10 42 9 50 Z" fill={c.treeBottom} />
          <circle cx="9" cy="2" r="3" fill={c.seed} />
        </g>
      </svg>
      <span className="flex flex-col justify-center leading-none">
        <span
          className="font-brand-title text-xl sm:text-2xl font-extrabold tracking-[0.16em]"
          style={{ color: c.title }}
        >
          LAIMAS
        </span>
        <span
          className="font-brand-sub text-[9px] sm:text-[10px] font-bold tracking-[0.14em] uppercase mt-1"
          style={{ color: c.tagline }}
        >
          {tagline}
        </span>
      </span>
    </span>
  )
}
