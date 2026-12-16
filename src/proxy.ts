import { NextResponse, type NextRequest } from 'next/server';
import { getSessionSecret, SESSION_COOKIE } from '@/lib/auth/config';
import { verifySessionToken } from '@/lib/auth/session-token';

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token, getSessionSecret());
  if (session) return NextResponse.next();

  const url = new URL('/sign-in', request.url);
  url.searchParams.set('next', request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/account/:path*', '/account'],
};
