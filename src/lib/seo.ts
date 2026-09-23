import { SITE_URL } from './site'

const OG_IMAGE = { url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'LAIMAS' }

// Next's metadata merging replaces nested objects like `openGraph`/`twitter`
// wholesale rather than deep-merging them, so every page that sets its own
// title/description must return the full object (not just the two fields)
// to avoid losing siteName/locale/type/images from the layout's defaults —
// this is also why the image is listed explicitly here instead of relying
// on the opengraph-image.tsx file convention to auto-inject it: this
// object's `images` field would silently overwrite that injection anyway.
export function buildSocialMetadata(title: string, description: string, path = '') {
  return {
    openGraph: {
      title,
      description,
      siteName: 'LAIMAS',
      url: `${SITE_URL}${path}`,
      locale: 'lv_LV',
      type: 'website' as const,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title,
      description,
      images: [OG_IMAGE.url],
    },
  }
}
