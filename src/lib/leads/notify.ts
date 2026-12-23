import { cop } from '@/content/pricing';
import { PRODUCTS, type LeadInput, type QuoteRecord } from './schema';

export type NotifyEnv = { resendKey?: string; to?: string; from?: string };

const digits = (phone: string) => {
  const d = phone.replace(/\D/g, '');
  return d.length === 10 ? '57' + d : d; // Colombian mobile typed without +57
};

/**
 * Emails the sales inbox the moment a lead is created, with a one-tap WhatsApp reply link.
 * Plain text on purpose: every field is visitor input, so there is no HTML to inject into.
 * Never throws: a failed notification must not fail the lead (it is already stored in Supabase).
 */
export async function notifyNewLead(v: LeadInput, env: NotifyEnv, fetchImpl: typeof fetch = fetch, quote?: QuoteRecord): Promise<boolean> {
  if (!env.resendKey || !env.to) return false;
  const product = PRODUCTS.find(p => p.value === v.product)?.label ?? v.product;
  const name = [v.firstName, v.lastName].filter(Boolean).join(' ');
  const reply = `https://wa.me/${digits(v.phone)}?text=${encodeURIComponent(`Hola ${v.firstName}, te escribo de ${product} por ${quote ? `la cotización ${quote.number} que pediste` : 'la solicitud que nos dejaste'}.`)}`;
  const a = v.attribution;
  const line = (label: string, value?: string) => (value ? `${label}: ${value}` : null);
  const text = [
    `${quote ? 'Nueva cotización' : 'Nuevo lead'}: ${product}`,
    '',
    ...(quote ? [
      `Número: ${quote.number}`,
      `Plan: ${quote.plan_name}`,
      quote.total === null ? 'Precio: por definir con el cliente' : `Primer pago: ${cop(quote.total)} (pago ${quote.pay}), válida hasta ${quote.valid_until}`,
      '',
    ] : []),
    line('Nombre', name),
    line('Negocio', v.company && v.company + (v.businessType ? ` (${v.businessType})` : '')),
    line('WhatsApp', v.phone),
    line('Responder por WhatsApp', reply),
    line('Correo', v.email),
    line('Cargo', v.position),
    line('Puntos de venta', v.pointsOfSale),
    line('Vehículos', v.vehicles),
    v.message ? `\nMensaje:\n${v.message}` : null,
    '',
    `Origen: ${a.source ?? 'directo'} / ${a.medium ?? '-'}${a.campaign ? ` / ${a.campaign}` : ''}`,
    `Página de llegada: ${a.landingPage ?? '-'}`,
  ].filter(l => l !== null).join('\n');

  try {
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.resendKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env.from || 'FlightDev Leads <onboarding@resend.dev>',
        to: env.to.split(',').map(s => s.trim()),
        ...(v.email ? { reply_to: v.email } : {}),
        // Subject lines carry no contact data, so inbox previews and notifications stay discreet.
        subject: (quote ? `Nueva cotización de ${product}: ${quote.plan_name}, ${quote.number}` : `Nuevo lead de ${product}: ${v.company}`).slice(0, 120),
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(JSON.stringify({ scope: 'lead-notify', event: 'send_failed', status: res.status }));
    return res.ok;
  } catch (err) {
    console.error(JSON.stringify({ scope: 'lead-notify', event: 'send_unreachable', name: err instanceof Error ? err.name : 'unknown' }));
    return false;
  }
}
