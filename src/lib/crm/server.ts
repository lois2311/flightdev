import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { authClient } from './auth';
import type { Board, LeadDetail } from './view';

export async function session() {
  const jar = await cookies();
  return authClient({
    getAll: () => jar.getAll(),
    // Pages cannot write cookies, only actions can: there the proxy has already refreshed the session.
    setAll: list => { try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch {} },
  });
}

/** Email of whoever is signed in, checked against Supabase and not just read from the cookie. */
const actor = cache(async () => {
  const email = (await (await session())?.auth.getClaims())?.data?.claims.email;
  if (!email) redirect('/crm/entrar');
  return email;
});

export class CrmError extends Error {}

export async function rpc<T>(fn: string, args: object): Promise<T> {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, ''), key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new CrmError('not_configured');
  const res = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(8000),
    headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify(args),
  }).catch(() => { throw new CrmError('unreachable'); });
  const text = await res.text();
  if (res.ok) return (text ? JSON.parse(text) : null) as T;
  let code = 'unexpected';
  try { code = JSON.parse(text).message ?? code; } catch {}
  // No personal data in the logs: function, status and the code the database raised.
  console.error(JSON.stringify({ scope: 'crm', fn, status: res.status, code: code.slice(0, 80) }));
  throw new CrmError(code);
}

async function asMember<T>(fn: string, args: object = {}) {
  const p_actor = await actor();
  try {
    return await rpc<T>(fn, { p_actor, ...args });
  } catch (e) {
    if (e instanceof CrmError && e.message === 'not_a_member') redirect('/crm/entrar?sin=acceso');
    throw e;
  }
}

export const getBoard = () => asMember<Board>('crm_board');
export const getLead = (id: string) => (/^[0-9a-f-]{36}$/.test(id) ? asMember<LeadDetail | null>('crm_lead', { p_lead: id }) : null);
export const progress = (id: string, payload: object) => asMember<null>('crm_progress', { p_lead: id, payload });
export const create = (payload: object) => asMember<string>('crm_create', { payload });
