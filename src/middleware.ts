import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get('glampick_access_token')?.value;
  const role = request.cookies.get('glampick_role')?.value;

  // 1. Захист маршрутів Super Admin
  if (pathname.startsWith('/admin')) {
    if (!token || role !== 'SUPER_ADMIN') {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 2. Захист маршрутів Host Dashboard
  if (pathname.startsWith('/dashboard')) {
    if (!token || (role !== 'HOST' && role !== 'SUPER_ADMIN')) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 3. Автоматичний редірект авторизованих користувачів зі сторінок логіну та реєстрації
  if (pathname === '/login' || pathname === '/register') {
    if (token) {
      if (role === 'SUPER_ADMIN') {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      if (role === 'HOST') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/login', '/register'],
};
