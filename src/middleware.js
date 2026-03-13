import { NextResponse } from 'next/server';

export function middleware(request) {
  const role = request.cookies.get('auth_role')?.value;
  const { pathname } = request.nextUrl;

  // Static assets and internal next API are ignored by the matcher below,
  // but just in case:
  if (
    pathname.startsWith('/_next') || 
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // If going to login page
  if (pathname === '/login') {
    if (role === 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    } else if (role === 'user') {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }

  // If not authenticated, redirect to login
  if (!role) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If going to admin page but not admin
  if (pathname.startsWith('/admin') && role !== 'admin') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
