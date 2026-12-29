import createMiddleware from 'next-intl/middleware'
import { routing } from '@/i18n/routing'
import { NextRequest, NextResponse } from 'next/server'

const intlMiddleware = createMiddleware(routing)

export default function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  // Redirect legacy /admin paths cleanly to canonical /zawa/admin
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const suffix = pathname.slice('/admin'.length)
    return NextResponse.redirect(new URL(`/zawa/admin${suffix}${search}`, request.url))
  }

  // Redirect bare /zawa/cms to the unified Control Room Property Management page
  if (pathname === '/zawa/cms' || pathname === '/zawa/cms/') {
    return NextResponse.redirect(new URL('/zawa/admin/pms', request.url))
  }

  // Skip admin, cms, api, media, newsletter action handlers, and static assets from i18n rewriting
  if (
    pathname.startsWith('/zawa/admin') ||
    pathname.startsWith('/zawa/cms') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/media') ||
    pathname.startsWith('/brand') ||
    pathname === '/newsletter/confirm' ||
    pathname === '/newsletter/unsubscribe' ||
    pathname.startsWith('/_next') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  return intlMiddleware(request)
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
