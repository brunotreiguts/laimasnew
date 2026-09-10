import { NextRequest, NextResponse } from 'next/server'
import { defaultLocale, isLocale } from './i18n/locales'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
    return NextResponse.next()
  }

  const [, maybeLocale, ...rest] = pathname.split('/')

  // Collapse locale-prefixed URLs (old indexed /lv/... links, disabled
  // /en/... links) down to the bare path — the locale segment is served
  // from internally, not exposed in the public URL.
  if (isLocale(maybeLocale) || maybeLocale === 'en') {
    const url = request.nextUrl.clone()
    url.pathname = `/${rest.join('/')}`
    return NextResponse.redirect(url, 308)
  }

  // Serve every bare path from the default locale's route tree without
  // exposing the locale segment in the URL.
  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  // Skip _next assets, any static file (has a dot in its last segment, e.g.
  // favicon.ico, icon.svg, waze-icon.png, robots.txt), and Next's generated
  // opengraph-image/twitter-image routes (served without a file extension,
  // so the dot check above doesn't catch them) — only page routes need
  // locale handling.
  matcher: ['/((?!_next|opengraph-image|twitter-image|.*\\..*).*)'],
}
