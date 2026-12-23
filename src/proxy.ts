import { NextResponse, type NextRequest } from 'next/server';
import { authClient } from '@/lib/crm/auth';

// Keeps the CRM session fresh and sends strangers to the door. It is not the lock: every read and write checks again in
// lib/crm/server.ts and once more inside the database (0003_crm.sql).
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = authClient({
    getAll: () => request.cookies.getAll(),
    setAll(list, headers) {
      list.forEach(({ name, value }) => request.cookies.set(name, value));
      response = NextResponse.next({ request });
      list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
    },
  });
  const signedIn = !!(await supabase?.auth.getClaims())?.data?.claims;
  if (!signedIn && request.nextUrl.pathname !== '/crm/entrar') response = NextResponse.redirect(new URL('/crm/entrar', request.url));
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = { matcher: '/crm/:path*' };
