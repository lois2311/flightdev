// What the CRM screens show, worked out from what the database answers (supabase/migrations/0003_crm.sql). No secrets here:
// both the server and the browser use it.
import { cop, CATALOG } from '@/content/pricing';
import type { QuoteRecord } from '@/lib/leads/schema';

export type Pipeline = 'vendra' | 'fleettrack' | 'services';
export type Stage = { pipeline: Pipeline; key: string; name: string; won: boolean; lost: boolean };
export type Lead = {
  id: string; product: string; pipeline: Pipeline; stage: string; stageName: string; won: boolean; lost: boolean;
  name: string; company: string | null; phone: string; email: string | null; message: string | null;
  source: string | null; medium: string | null; landing: string | null; createdAt: string; updatedAt: string;
  quote: QuoteRecord | null; waitingSince: string | null; next: { subject: string; dueAt: string | null } | null;
};
export type Board = { member: string; stages: Stage[]; leads: Lead[] };
export type Happening = { id: string; type: string; subject: string; body: string | null; dueAt: string | null; doneAt: string | null; at: string; actor: string | null };
export type LeadDetail = Lead & {
  member: string; businessType: string | null; details: Record<string, unknown>; consentAt: string; consentVersion: string; marketing: boolean;
  stages: Omit<Stage, 'pipeline'>[]; history: Happening[];
};

export const PIPELINES: Record<Pipeline, string> = { vendra: 'Vendra', fleettrack: 'Nexo', services: 'Proyectos' };

const TZ = { timeZone: 'America/Bogota' } as const, DAY = 864e5;
/** Calendar day in Bogotá, as YYYY-MM-DD: the server runs in UTC, where the day changes at 7 p. m. */
export const dayOf = (t: string | number | Date) => new Date(t).toLocaleDateString('en-CA', TZ);
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

export const shortDate = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString('es-CO', { ...TZ, day: 'numeric', month: 'short' });
export const moment = (t: string) => new Date(t).toLocaleString('es-CO', { ...TZ, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export function ago(t: string, now: number) {
  const min = Math.max(0, Math.floor((now - Date.parse(t)) / 6e4));
  if (min < 1) return 'hace un momento';
  if (min < 60) return `hace ${min} min`;
  if (min < 1440) return `hace ${Math.floor(min / 60)} h`;
  const d = Math.floor(min / 1440);
  return d === 1 ? 'hace 1 día' : `hace ${d} días`;
}
export function dueText(day: string, now: number) {
  const d = daysBetween(dayOf(now), day);
  return d < -1 ? `venció hace ${-d} días` : d === -1 ? 'venció ayer' : d === 0 ? 'hoy' : d === 1 ? 'mañana' : `el ${shortDate(day)}`;
}

export const wants = (l: Pick<Lead, 'quote' | 'pipeline'>) => (!l.quote ? PIPELINES[l.pipeline] : l.quote.product === 'software' ? l.quote.plan_name : `${CATALOG[l.quote.product].name} ${l.quote.plan_name}`);
export const worth = (l: Pick<Lead, 'quote'>) => (l.quote?.total == null ? 'a cotizar' : cop(l.quote.total));

export type Due = { lead: Lead; why: string; late: boolean };
const SOON = 3;

/** The day's queue. Each open lead shows up once, under the most urgent reason; whoever has a later step is left out. */
export function dayQueue(leads: Lead[], now: number) {
  const today = dayOf(now), q = { waiting: [] as Due[], due: [] as Due[], expiring: [] as Due[], adrift: [] as Due[], later: 0 };
  for (const lead of leads) {
    if (lead.won || lead.lost) continue;
    const step = lead.next?.dueAt ? dayOf(lead.next.dueAt) : null, until = lead.quote?.valid_until ?? null;
    if (lead.waitingSince) q.waiting.push({ lead, why: `Llegó ${ago(lead.waitingSince, now)}`, late: now - Date.parse(lead.waitingSince) > DAY });
    else if (step && step <= today) q.due.push({ lead, why: `${lead.next!.subject}, ${dueText(step, now)}`, late: step < today });
    else if (until && until >= today && daysBetween(today, until) <= SOON) q.expiring.push({ lead, why: `${lead.quote!.number} vence ${dueText(until, now)}`, late: false });
    else if (!lead.next) q.adrift.push({ lead, why: `Último movimiento ${ago(lead.updatedAt, now)}`, late: false });
    else q.later++;
  }
  const oldest = (key: (l: Lead) => string) => (a: Due, b: Due) => key(a.lead).localeCompare(key(b.lead));
  q.waiting.sort(oldest(l => l.waitingSince!));
  q.due.sort(oldest(l => l.next!.dueAt!));
  q.expiring.sort(oldest(l => l.quote!.valid_until!));
  q.adrift.sort(oldest(l => l.updatedAt));
  return q;
}

export type QuoteState = 'Vigente' | 'Vencida' | 'Sin precio' | 'Ganada' | 'Perdida';
export const quoteState = (l: Pick<Lead, 'quote' | 'won' | 'lost'>, now: number): QuoteState =>
  l.won ? 'Ganada' : l.lost ? 'Perdida' : !l.quote?.valid_until ? 'Sin precio' : l.quote.valid_until < dayOf(now) ? 'Vencida' : 'Vigente';

/** wa.me number: a Colombian mobile is usually typed without its 57. */
export const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, '');
  return d.length === 10 && d.startsWith('3') ? `57${d}` : d;
};
export function greeting(l: Pick<Lead, 'name' | 'quote' | 'pipeline' | 'won' | 'lost'>, member: string, now: number) {
  const hi = `Hola ${l.name.split(' ')[0]}, soy ${member}, de FlightDev.`;
  if (!l.quote) return `${hi} Te escribo por tu solicitud sobre ${PIPELINES[l.pipeline] === 'Proyectos' ? 'tu proyecto' : PIPELINES[l.pipeline]}. ¿Cuándo te queda bien que hablemos?`;
  const price = l.quote.total !== null && quoteState(l, now) === 'Vigente' ? `, por ${cop(l.quote.total)}` : '';
  return `${hi} Te escribo por tu cotización ${l.quote.number} de ${wants(l)}${price}. ¿Cuándo te queda bien que la revisemos?`;
}

/** A form that came in again is stored as JSON: this turns it into lines a person can check against the contact. */
export function bodyLines(h: Pick<Happening, 'type' | 'body'>): string[] {
  if (!h.body) return [];
  if (h.type !== 'form_resubmission' && h.type !== 'task') return [h.body];
  try {
    const b = JSON.parse(h.body), q = b.details?.quote as QuoteRecord | undefined;
    return [
      [[b.first_name, b.last_name].filter(Boolean).join(' '), b.company, b.phone, b.email].filter(Boolean).join(', '),
      q ? `${q.number}, ${q.plan_name}, ${q.total === null ? 'a cotizar' : cop(q.total)}` : '',
      b.message ?? '',
    ].filter(Boolean);
  } catch {
    return [h.body];
  }
}
