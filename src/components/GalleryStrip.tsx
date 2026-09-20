'use client'

import { useEffect, useState, type KeyboardEvent } from 'react'

type GalleryImage = {
  url: string
  alt: string
  caption?: string
}

type Props = {
  images: GalleryImage[]
  closeLabel: string
  prevLabel: string
  nextLabel: string
}

export function GalleryStrip({ images, closeLabel, prevLabel, nextLabel }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  useEffect(() => {
    if (openIndex === null) return
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') setOpenIndex(null)
      if (event.key === 'ArrowRight') setOpenIndex((i) => (i === null ? i : (i + 1) % images.length))
      if (event.key === 'ArrowLeft') setOpenIndex((i) => (i === null ? i : (i - 1 + images.length) % images.length))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openIndex, images.length])

  function handleThumbKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setOpenIndex(index)
    }
  }

  const active = openIndex === null ? null : images[openIndex]

  return (
    <>
      <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        {images.map((img, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setOpenIndex(index)}
            onKeyDown={(e) => handleThumbKeyDown(e, index)}
            className="relative shrink-0 w-64 h-44 sm:w-80 sm:h-56 snap-start rounded-xl overflow-hidden bg-linen-100 border border-linen-200 cursor-zoom-in"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-[60] bg-charcoal/90 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setOpenIndex(null)}
        >
          <button
            type="button"
            onClick={() => setOpenIndex(null)}
            aria-label={closeLabel}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6 L18 18 M18 6 L6 18" />
            </svg>
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setOpenIndex((openIndex! - 1 + images.length) % images.length) }}
                aria-label={prevLabel}
                className="absolute left-2 sm:left-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 6 L9 12 L15 18" />
                </svg>
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setOpenIndex((openIndex! + 1) % images.length) }}
                aria-label={nextLabel}
                className="absolute right-2 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 6 L15 12 L9 18" />
                </svg>
              </button>
            </>
          )}

          <div className="max-w-5xl max-h-full flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <div className="relative w-[min(85vw,900px)] h-[min(75vh,700px)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={active.url} alt={active.alt} className="w-full h-full object-contain" />
            </div>
            {active.caption && <p className="text-sm text-linen-100/90 text-center">{active.caption}</p>}
          </div>
        </div>
      )}
    </>
  )
}
