import { NextRequest, NextResponse } from 'next/server'
import { getIronSession } from 'iron-session'
import type { SessionData } from '@/lib/auth/session'

const SESSION_SECRET = process.env.SESSION_SECRET!

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/dashboard') || pathname.startsWith('/projects') || pathname.startsWith('/reports')) {
    const response = NextResponse.next()
    const session = await getIronSession<SessionData>(request, response, {
      password: SESSION_SECRET,
      cookieName: 'feedback_session',
    })

    if (!session.isAdmin) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('from', pathname)
      return NextResponse.redirect(loginUrl)
    }

    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/projects/:path*', '/reports/:path*'],
}
