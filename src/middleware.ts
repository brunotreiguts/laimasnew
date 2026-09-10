import { NextRequest, NextResponse } from 'next/server'
import { defaultLocale, isLocale } from './i18n/locales'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
    return NextResponse.next()
  }

  const [, maybeLocale, ...rest] = pathname.split('/')
  if (isLocale(maybeLocale)) {
    return NextResponse.next()
  }

  // Strip a disabled/removed locale prefix (e.g. old /en links) instead of
  // doubling it up under the default locale.
  const remainder = maybeLocale === 'en' ? `/${rest.join('/')}` : pathname

  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${remainder === '/' ? '' : remainder}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/((?!_next|favicon.ico|icon.svg).*)'],
}
