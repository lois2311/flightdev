'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import Link from 'next/link';
import { waLink } from '@/config';
import { track } from '@/lib/analytics';
import { readAttribution } from '@/lib/attribution';
import { postLead } from '@/lib/leads/post';
import { FLEET_BUSINESS, VENDRA_BUSINESS, validateLead, type Product } from '@/lib/leads/schema';

type Key = 'firstName' | 'company' | 'phone' | 'consent';
const ORDER: Key[] = ['firstName', 'company', 'phone', 'consent'];
const REST = { lastName: '', email: '', position: '', pointsOfSale: '', vehicles: '', drivers: '', message: '', marketingOptIn: false };

export type QuickLeadCopy = {
  productName: string;
  formAriaLabel: string;
  businessOptions: readonly string[] | null;
  whatsappMessage: (firstName: string, company: string) => string;
};

/** Product-specific copy and options for QuickLead so it can be reused across Vendra, Nexo and services. */
export function getQuickLeadCopy(product: Product): QuickLeadCopy {
  if (product === 'vendra') {
    return {
      productName: 'Vendra POS',
      formAriaLabel: 'Pedir una demo de Vendra POS',
      businessOptions: VENDRA_BUSINESS,
      whatsappMessage: (firstName, company) => `Hola, soy ${firstName} de ${company}. Acabo de pedir una demo de Vendra POS.`,
    };
  }
  if (product === 'fleettrack') {
    return {
      productName: 'Nexo (Taller y FleetTrack)',
      formAriaLabel: 'Pedir una demo de Nexo (Taller y FleetTrack)',
      businessOptions: FLEET_BUSINESS,
      whatsappMessage: (firstName, company) => `Hola, soy ${firstName} de ${company}. Acabo de pedir una demo de Nexo (Taller y FleetTrack).`,
    };
  }
  return {
    productName: 'FlightDev',
    formAriaLabel: 'Solicitar información con FlightDev',
    businessOptions: null,
    whatsappMessage: (firstName, company) => `Hola, soy ${firstName} de ${company}. Acabo de enviar una solicitud en FlightDev.`,
  };
}

/**
 * Short lead form for a hero (Toast pattern): only the fields /api/leads requires, so the visitor commits without
 * scrolling to the full form. Same validation and endpoint as LeadForm; the full form at #demo stays for details.
 * Business type is optional and only there to route the lead (Loggro and Siigo ask it up front).
 */
export default function QuickLead({ product, formName }: { product: Product; formName: string }) {
  const uid = useId();
  const [v, setV] = useState({ firstName: '', company: '', phone: '', businessType: '', consent: false });
  const copy = getQuickLeadCopy(product);
  const business = copy.businessOptions;
  const [touched, setTouched] = useState<Partial<Record<Key, true>>>({});
  const [status, setStatus] = useState<{ kind: 'editing' | 'submitting' | 'sent' } | { kind: 'failed'; message: string }>({ kind: 'editing' });
  const startedAt = useRef<number | null>(null), reported = useRef(false), honeypot = useRef<HTMLInputElement>(null), formRef = useRef<HTMLFormElement>(null);
  useEffect(() => { startedAt.current = Date.now(); }, []);

  const lead = { ...REST, ...v, product };
  const check = validateLead({ ...lead, attribution: {} });
  const err = (k: Key) => (touched[k] && !check.ok ? check.errors[k] : undefined);
  const set = (k: Key | 'businessType', val: string | boolean) => setV(p => ({ ...p, [k]: val }));
  const blur = (k: Key) => setTouched(t => ({ ...t, [k]: true }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status.kind === 'submitting') return;
    if (!check.ok) {
      setTouched({ firstName: true, company: true, phone: true, consent: true });
      const first = ORDER.find(k => k in check.errors);
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    setStatus({ kind: 'submitting' });
    track('form_submit', { form: formName, product });
    const out = await postLead({ ...lead, attribution: readAttribution() }, honeypot.current?.value ?? '', startedAt.current);
    if (out.kind === 'sent') {
      track('lead_created', { form: formName, product, lead_type: 'demo' });
    }
    setStatus(out.kind === 'sent' ? out : { kind: 'failed', message: out.message });
  };

  if (status.kind === 'sent') {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-2xl bg-noche p-6 text-hueso">
        <span className="font-code text-[11px] tracking-[.1em] text-voltaje">SOLICITUD RECIBIDA</span>
        <p className="m-0 font-grotesk text-xl font-semibold">Gracias, {v.firstName}. Te escribimos por WhatsApp al {v.phone}.</p>
        <a href={waLink(copy.whatsappMessage(v.firstName, v.company))} target="_blank" rel="noopener noreferrer"
          data-track="whatsapp_click" data-track-label="whatsapp-gracias-hero" data-product={product} className="w-fit font-semibold text-voltaje underline underline-offset-4">
          ¿Prefieres escribirnos ya? Abre WhatsApp
        </a>
      </div>
    );
  }

  const field = (k: 'firstName' | 'company' | 'phone', label: string, extra: InputHTMLAttributes<HTMLInputElement>) => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={`${uid}-${k}`} className="field-label">{label}</label>
      <input id={`${uid}-${k}`} data-field={k} className="field h-12 w-full px-4" value={v[k]} onChange={e => set(k, e.target.value)} onBlur={() => blur(k)}
        aria-invalid={err(k) ? true : undefined} aria-describedby={err(k) ? `${uid}-${k}-err` : undefined} {...extra} />
      {err(k) && <p id={`${uid}-${k}-err`} className="field-error">{err(k)}</p>}
    </div>
  );

  return (
    // Noche plate on the Voltaje field, like the logo above it: dark fields keep their contrast and the CTA keeps Voltaje.
    <form ref={formRef} onSubmit={submit} noValidate aria-busy={status.kind === 'submitting'} aria-label={copy.formAriaLabel}
      onFocus={() => { if (!reported.current) { reported.current = true; track('form_start', { form: formName, product }); } }}
      className="relative flex flex-col gap-4 rounded-2xl bg-noche p-5 text-hueso sm:p-6">
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>No llenar este campo<input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {field('firstName', 'Tu nombre', { autoComplete: 'given-name', maxLength: 80 })}
        {field('company', 'Tu negocio', { autoComplete: 'organization', maxLength: 120 })}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {business && (
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={`${uid}-businessType`} className="field-label">Tipo de negocio <span className="font-normal text-muted">(opcional)</span></label>
            <select id={`${uid}-businessType`} className="field h-12 w-full px-4" value={v.businessType} onChange={e => set('businessType', e.target.value)}>
              <option value="">Selecciona…</option>
              {business.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        )}
        {field('phone', 'WhatsApp', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: '300 123 4567', maxLength: 30 })}
      </div>
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-1">
          <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-snug text-niebla">
            <input type="checkbox" data-field="consent" checked={v.consent} onChange={e => set('consent', e.target.checked)} onBlur={() => blur('consent')}
              aria-invalid={err('consent') ? true : undefined} aria-describedby={err('consent') ? `${uid}-consent-err` : undefined}
              className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#B4E854]" />
            <span>Autorizo el tratamiento de mis datos para responder esta solicitud (<Link href="/privacidad" className="text-voltaje underline underline-offset-2">política</Link>).</span>
          </label>
          {err('consent') && <p id={`${uid}-consent-err`} className="field-error pl-8">{err('consent')}</p>}
        </div>
        <button type="submit" disabled={status.kind === 'submitting'}
          className="h-12 cursor-pointer rounded-xl bg-voltaje px-5 font-semibold text-noche transition-colors hover:bg-voltaje-hover disabled:cursor-wait disabled:opacity-70">
          {status.kind === 'submitting' ? 'Enviando…' : 'Quiero una demo'}
        </button>
      </div>
      {status.kind === 'failed' && <p role="alert" className="m-0 rounded-lg border border-error/40 bg-error/10 px-4 py-3 text-sm">{status.message}</p>}
    </form>
  );
}
