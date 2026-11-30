import { handleSchedule } from '@vercel/schedules';
import { metric } from '@vercel/functions';

export const runtime = 'nodejs';

// Supabase pauses free projects after about a week without activity, and a paused CRM drops every lead.
// One tiny read a day keeps it awake. Private: only Vercel's scheduler can invoke it (schedule/v1beta trigger in vercel.json).
export const POST = handleSchedule(async () => {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    metric('crm.keepalive', 1, { outcome: 'not_configured' });
    return;
  }
  const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/pipelines?select=key&limit=1`, {
    headers: { apikey: key, authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(10_000),
  });
  metric('crm.keepalive', 1, { outcome: res.ok ? 'ok' : 'error' });
  // A thrown error shows as a failed run in the Schedules execution history.
  if (!res.ok) throw new Error(`keepalive failed: ${res.status}`);
});
