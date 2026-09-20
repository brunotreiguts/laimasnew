import type { Media } from '../payload-types'

// Falls back to the original file when a resized variant hasn't been
// generated yet (e.g. media uploaded before this size was added).
export function mediaSizeUrl(media: Media | null | undefined, size: 'thumbnail' | 'gallery'): string | undefined {
  return media?.sizes?.[size]?.url ?? media?.url ?? undefined
}
