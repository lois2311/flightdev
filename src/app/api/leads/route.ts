import { metric } from '@vercel/functions';
import { handleLeadRequest } from '@/lib/leads/intake';

export const runtime = 'nodejs';

// Outcome by status class: 201 also covers silently dropped spam and duplicates (leads.created counts only real ones).
const OUTCOME: Record<number, string> = { 201: 'accepted', 400: 'invalid', 403: 'forbidden', 413: 'invalid', 429: 'rate_limited' };

export async function POST(req: Request) {
  const startedAt = performance.now();
  const res = await handleLeadRequest(req, {
    supabaseUrl: process.env.SUPABASE_URL,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    ipSalt: process.env.LEAD_IP_SALT,
    notify: {
      resendKey: process.env.RESEND_API_KEY,
      to: process.env.LEADS_NOTIFY_TO ?? 'luisemecasa@flightdevco.com',
      from: process.env.LEADS_FROM_EMAIL,
    },
  });
  const outcome = OUTCOME[res.status] ?? 'error';
  metric('leads.requests', 1, { outcome });
  metric('leads.duration_ms', performance.now() - startedAt, { outcome });
  return res;
}
