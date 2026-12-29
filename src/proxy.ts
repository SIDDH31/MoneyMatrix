import NextAuth from 'next-auth';
import { NextResponse, type NextFetchEvent, type NextProxy } from 'next/server';
import { authConfig } from './lib/auth.config';

const guard = NextAuth(authConfig).auth((request, event: NextFetchEvent) => {
  // The event selects the proxy overload of auth(), rather than the route handler.
  void event;
  const url = request.nextUrl.clone();
  const isAuthPage = url.pathname === '/login' || url.pathname === '/register';
  if (request.auth?.user) {
    return isAuthPage ? NextResponse.redirect(new URL('/dashboard', url)) : NextResponse.next();
  }
  if (isAuthPage) return NextResponse.next();
  const callbackUrl = url.pathname + url.search;
  url.pathname = '/login';
  url.search = '';
  url.searchParams.set('callbackUrl', callbackUrl);
  return NextResponse.redirect(url);
});

export const proxy: NextProxy = async (request, event) => {
  const response = await guard(request, event);
  // Read-only routing. A delayed prefetch must never write its earlier session
  // back into the browser after the sign-out action cleared it.
  if (response instanceof Response) response.headers.delete('set-cookie');
  return response;
};

export const config = {
  matcher: ['/dashboard/:path*', '/student', '/investments', '/onboarding', '/login', '/register'],
};
