import { createServerClient, type CookieMethodsServer } from '@supabase/ssr';

/** Supabase Auth of the site's own project. Only the server touches the session: its cookies never reach page scripts. */
export function authClient(cookies: CookieMethodsServer) {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createServerClient(url, key, {
    cookies,
    cookieOptions: { path: '/crm', httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' },
  });
}
