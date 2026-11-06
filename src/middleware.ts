import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get('glampick_access_token')?.value;
  const role = request.cookies.get('glampick_role')?.value;

  // 1. Захист маршрутів Super Admin
  if (pathname.startsWith('/admin')) {
    if (!token || role !== 'SUPER_ADMIN') {
      const homeUrl = new URL('/', request.url);
      homeUrl.searchParams.set('auth', 'login');
      return NextResponse.redirect(homeUrl);
    }
    return NextResponse.next();
  }

  // 2. Захист маршрутів Host Dashboard
  if (pathname.startsWith('/dashboard')) {
    if (!token || (role !== 'HOST' && role !== 'SUPER_ADMIN')) {
      const homeUrl = new URL('/', request.url);
      homeUrl.searchParams.set('auth', 'login');
      return NextResponse.redirect(homeUrl);
    }
    return NextResponse.next();
  }

  // 3. Окремих сторінок /login та /register більше немає — перенаправляємо на головну з відкриттям модалки
  if (pathname === '/login' || pathname === '/register') {
    if (token) {
      if (role === 'SUPER_ADMIN') {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      if (role === 'HOST') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
    const homeUrl = new URL('/', request.url);
    homeUrl.searchParams.set('auth', pathname === '/register' ? 'register' : 'login');
    return NextResponse.redirect(homeUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/login', '/register'],
};
