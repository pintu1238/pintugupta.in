import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname === '/admin-internal/upload') {
    return NextResponse.next();
  }

  if (pathname === '/admin-internal' || pathname.startsWith('/admin-internal/')) {
    return new NextResponse('Not Found', { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin-internal', '/admin-internal/:path*'],
};