'use client';

import { createLead } from '@/app/crm/actions';
import { CATALOG } from '@/content/pricing';
import type { LeadDetail } from '@/lib/crm/view';
import { FIELD, PRIMARY, Problem } from './ui';
import { useSubmit } from './useSubmit';

const LABEL = 'grid gap-1.5 text-[15px] font-semibold';
const SOURCES = ['WhatsApp', 'Instagram', 'Llamada', 'Recomendado', 'Visita al negocio'];

export default function NewLead({ from }: { from: LeadDetail | null }) {
  const { error, pending, onSubmit } = useSubmit(createLead);
  const chosen = from?.quote ? `${from.quote.product}|${from.quote.plan}` : from?.pipeline === 'fleettrack' ? 'nexo|profesional' : from?.pipeline === 'services' ? 'software|interno' : 'vendra|comercio';
  return (
    <form method="post" onSubmit={onSubmit} aria-busy={pending} className="mt-5 grid max-w-2xl gap-4 rounded-xl border border-vuelo/12 bg-white p-4 sm:grid-cols-2 sm:p-6">
      <label className={LABEL}>Nombre<input name="firstName" required maxLength={80} autoComplete="off" defaultValue={from?.name} className={FIELD} /></label>
      <label className={LABEL}>WhatsApp<input name="phone" type="tel" required maxLength={20} autoComplete="off" defaultValue={from?.phone} className={FIELD} /></label>
      <label className={LABEL}>Negocio (opcional)<input name="company" maxLength={120} autoComplete="off" defaultValue={from?.company ?? ''} className={FIELD} /></label>
      <label className={LABEL}>Correo (opcional)<input name="email" type="email" maxLength={160} autoComplete="off" defaultValue={from?.email ?? ''} className={FIELD} /></label>
      <label className={LABEL}>Qué le interesa
        <select name="offer" defaultValue={chosen} className={FIELD}>
          {Object.entries(CATALOG).map(([id, p]) => p.plans.map(plan => <option key={plan.id} value={`${id}|${plan.id}`}>{p.name}: {plan.name}</option>))}
        </select>
      </label>
      <label className={LABEL}>Forma de pago
        <select name="pay" defaultValue={from?.quote?.pay ?? 'mensual'} className={FIELD}><option value="mensual">Mensual</option><option value="anual">Anual, con 15 % menos</option></select>
      </label>
      <label className={LABEL}>¿De dónde llegó?
        <select name="source" defaultValue={SOURCES.includes(from?.source ?? '') ? from!.source! : SOURCES[0]} className={FIELD}>{SOURCES.map(s => <option key={s}>{s}</option>)}</select>
      </label>
      <label className={`${LABEL} sm:col-span-2`}>Qué necesita (opcional)<textarea name="message" rows={3} maxLength={1500} className={FIELD} /></label>
      <label className="flex min-h-11 items-start gap-3 text-[15px] sm:col-span-2"><input type="checkbox" name="consent" className="mt-0.5 size-5 shrink-0 accent-enlace" />Esta persona autorizó que guardemos sus datos para atender su solicitud.</label>
      <div className="grid gap-4 sm:col-span-2"><Problem>{error}</Problem>
        <button disabled={pending} className={`${PRIMARY} justify-self-start`}>{pending ? 'Guardando…' : 'Guardar y cotizar'}</button>
      </div>
    </form>
  );
}
