import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  images: {
    // next/image offers every width in these lists for each photo, and Vercel
    // bills each one as a transformation. Nothing renders wider than 320 CSS px,
    // so the default 15 widths (up to 3840) only burn quota.
    deviceSizes: [640],
    imageSizes: [32, 64, 128, 256],
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      {
        pathname: '/waze-icon.png',
      },
    ],
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // geolocation left open so the embedded Google Map's "your location" keeps working.
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), payment=()' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ]
  },
  // The vercel.app host serves a duplicate copy of the site; send it to the real domain.
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'laimasnew.vercel.app' }],
        destination: 'https://www.laimas.lv/:path*',
        permanent: true,
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

const config = withPayload(nextConfig, { devBundleServerPackages: false })

// withPayload sends `Critical-CH: Sec-CH-Prefers-Color-Scheme` on every route
// (for admin dark mode). Critical-CH makes Chrome discard the first response
// and refetch the page — an extra round trip (~0.8s on mobile) on every first
// visit. Only the admin needs it, so scope that rule to /admin.
const payloadHeaders = config.headers!
config.headers = async () =>
  (await payloadHeaders()).map((rule) =>
    rule.headers.some((h) => h.key === 'Critical-CH') ? { ...rule, source: '/admin/:path*' } : rule,
  )

export default config
