'use client'

import { useEffect, useState, useSyncExternalStore, type KeyboardEvent } from 'react'
import Image from 'next/image'
import useEmblaCarousel from 'embla-carousel-react'
import type { EmblaCarouselType } from 'embla-carousel'

type GalleryImage = {
  thumbUrl: string
  fullUrl: string
  alt: string
  caption?: string
}

type Props = {
  images: GalleryImage[]
  closeLabel: string
  prevLabel: string
  nextLabel: string
}

// Embla's scroll state lives outside React; useSyncExternalStore (rather than
// an effect calling setState) is the concurrent-safe way to mirror it.
function useCanScroll(emblaApi: EmblaCarouselType | undefined, direction: 'prev' | 'next') {
  return useSyncExternalStore(
    (onChange) => {
      if (!emblaApi) return () => {}
      emblaApi.on('select', onChange).on('reInit', onChange)
      return () => {
        emblaApi.off('select', onChange).off('reInit', onChange)
      }
    },
    () => (emblaApi ? (direction === 'prev' ? emblaApi.canScrollPrev() : emblaApi.canScrollNext()) : false),
    () => false,
  )
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  const d = direction === 'left' ? 'M15 6 L9 12 L15 18' : 'M9 6 L15 12 L9 18'
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

export function GalleryStrip({ images, closeLabel, prevLabel, nextLabel }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  // dragFree would make scrollNext/scrollPrev only nudge by a near-continuous
  // amount instead of a full slide, which defeats the arrow buttons. Keeping
  // slide-snapping still allows free dragging/swiping — it just settles on a
  // slide after release.
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps' })
  const canScrollPrev = useCanScroll(emblaApi, 'prev')
  const canScrollNext = useCanScroll(emblaApi, 'next')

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
      <div className="relative">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-4">
            {images.map((img, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setOpenIndex(index)}
                onKeyDown={(e) => handleThumbKeyDown(e, index)}
                className="relative shrink-0 w-64 h-44 sm:w-80 sm:h-[336px] rounded-xl overflow-hidden bg-linen-100 border border-linen-200 cursor-zoom-in"
              >
                <Image
                  src={img.thumbUrl}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 640px) 320px, 256px"
                  priority={index === 0}
                  className="object-cover"
                  draggable={false}
                />
              </button>
            ))}
          </div>
        </div>

        {canScrollPrev && (
          <>
            <div className="pointer-events-none absolute left-0 top-0 bottom-4 w-10 sm:w-16 bg-gradient-to-r from-white to-transparent" />
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label={prevLabel}
              className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-soft border border-linen-200 text-pine-800 hover:bg-linen-100 flex items-center justify-center transition-colors"
            >
              <ChevronIcon direction="left" />
            </button>
          </>
        )}
        {canScrollNext && (
          <>
            <div className="pointer-events-none absolute right-0 top-0 bottom-4 w-10 sm:w-16 bg-gradient-to-l from-white to-transparent" />
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label={nextLabel}
              className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-soft border border-linen-200 text-pine-800 hover:bg-linen-100 flex items-center justify-center transition-colors"
            >
              <ChevronIcon direction="right" />
            </button>
          </>
        )}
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
                <ChevronIcon direction="left" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setOpenIndex((openIndex! + 1) % images.length) }}
                aria-label={nextLabel}
                className="absolute right-2 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <ChevronIcon direction="right" />
              </button>
            </>
          )}

          <div className="max-w-[92vw] max-h-[85vh] flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.fullUrl}
              alt={active.alt}
              className="max-w-[85vw] max-h-[70vh] sm:max-h-[75vh] w-auto h-auto object-contain rounded"
            />
            {active.caption && <p className="text-sm text-linen-100/90 text-center">{active.caption}</p>}
          </div>
        </div>
      )}
    </>
  )
}
