'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import Link from 'next/link';
import { waLink } from '@/config';
import { track } from '@/lib/analytics';
import { readAttribution } from '@/lib/attribution';
import { postLead } from '@/lib/leads/post';
import { LEAD_PRODUCT, validateLead, type QuoteChoice } from '@/lib/leads/schema';
import s from './quote.module.css';

type Key = 'firstName' | 'phone' | 'consent';
const ORDER: Key[] = ['firstName', 'phone', 'consent'];

/**
 * The end of the sheet: the visitor signs the quote with a name and a WhatsApp, and it is stored as a lead with a number.
 * Contact comes last, after the price, and nobody is held back by it: WhatsApp and the PDF work without leaving any data.
 * What was typed survives a failed send and a change of plan.
 */
export default function QuoteRequest({ choice, priced, ask, detail, number, onNumber, onPdf }: {
  choice: QuoteChoice; priced: boolean; ask: string; detail: string; number?: string; onNumber: (n: string) => void; onPdf: () => void;
}) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({ firstName: '', phone: '', consent: false });
  const [touched, setTouched] = useState<Partial<Record<Key, true>>>({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState('');
  const root = useRef<HTMLDivElement>(null), honeypot = useRef<HTMLInputElement>(null), startedAt = useRef<number | null>(null), jump = useRef('');

  useEffect(() => { startedAt.current = Date.now(); }, []);
  // Focus moves only after the visitor's own click, never because another plan was chosen.
  useEffect(() => {
    if (!jump.current) return;
    root.current?.querySelector<HTMLElement>(jump.current)?.focus();
    jump.current = '';
  });

  const lead = { ...v, quote: choice }, check = validateLead(lead), product = LEAD_PRODUCT[choice.product];
  const err = (k: Key) => (touched[k] && !check.ok ? check.errors[k] : undefined);
  const blur = (k: Key) => setTouched(t => ({ ...t, [k]: true }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!check.ok) {
      setTouched({ firstName: true, phone: true, consent: true });
      const first = ORDER.find(k => k in check.errors);
      if (first) root.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      else setFailed(Object.values(check.errors)[0]!);
      return;
    }
    setSending(true); setFailed('');
    track('form_submit', { form: 'cotizador', product });
    const out = await postLead({ ...lead, attribution: readAttribution() }, honeypot.current?.value ?? '', startedAt.current);
    setSending(false);
    if (out.kind === 'failed') return setFailed(out.message);
    track('lead_created', { form: 'cotizador', product, lead_type: 'cotizacion' });
    jump.current = '[role="status"]';
    onNumber(out.quote ?? '');
  };

  const name = v.firstName.trim(), saved = number !== undefined;
  const whatsapp = (label: string, className: string) => (
    <a href={waLink(`Hola${name && `, soy ${name}`}. ${number ? `Dejé mi solicitud ${number}` : ask}: ${detail}.`)} target="_blank" rel="noopener noreferrer"
      data-track="whatsapp_click" data-track-label={saved ? 'cotizador-gracias' : 'cotizador'} data-product={choice.product} className={className}>{label}</a>
  );
  const field = (k: 'firstName' | 'phone', label: string, extra: InputHTMLAttributes<HTMLInputElement>) => (
    <div className={s.field}>
      <label htmlFor={`${uid}-${k}`}>{label}</label>
      <input id={`${uid}-${k}`} data-field={k} value={v[k]} onChange={e => setV(p => ({ ...p, [k]: e.target.value }))} onBlur={() => blur(k)}
        aria-invalid={err(k) ? true : undefined} aria-describedby={err(k) ? `${uid}-${k}-err` : undefined} {...extra} />
      {err(k) && <p id={`${uid}-${k}-err`} className={s.error}>{err(k)}</p>}
    </div>
  );

  return (
    <div ref={root} className={s.request}>
      {saved ? (
        <>
          <p role="status" tabIndex={-1} className={s.done}><b>Listo, {name.split(' ')[0]}.</b> Guardamos tu {priced ? 'cotización' : 'solicitud'}{number && <> con el número <b>{number}</b></>} y te escribimos por WhatsApp al <span className="whitespace-nowrap">{v.phone.trim()}</span>.</p>
          {whatsapp('Seguir por WhatsApp', `btn ${s.send}`)}
        </>
      ) : open ? (
        <form onSubmit={submit} noValidate aria-busy={sending} aria-label={priced ? 'Pedir esta cotización' : 'Pedir el precio'}>
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>No llenar este campo<input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          {field('firstName', 'Tu nombre', { autoComplete: 'given-name', maxLength: 80 })}
          {field('phone', 'Tu WhatsApp', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', maxLength: 30 })}
          <label className={s.consent}>
            <input type="checkbox" data-field="consent" checked={v.consent} onChange={e => setV(p => ({ ...p, consent: e.target.checked }))} onBlur={() => blur('consent')}
              aria-invalid={err('consent') ? true : undefined} aria-describedby={err('consent') ? `${uid}-consent-err` : undefined} />
            <span>Autorizo el tratamiento de mis datos para responder esta solicitud (<Link href="/privacidad">política</Link>).</span>
          </label>
          {err('consent') && <p id={`${uid}-consent-err`} className={s.error}>{err('consent')}</p>}
          <button type="submit" disabled={sending} className={`btn ${s.send}`}>{sending ? 'Enviando…' : 'Enviar solicitud'}</button>
          {failed && <p role="alert" className={s.error}>{failed}</p>}
        </form>
      ) : (
        <button type="button" className={`btn ${s.send}`} onClick={() => { jump.current = '[data-field="firstName"]'; setOpen(true); track('form_start', { form: 'cotizador', product }); }}>
          {priced ? 'Pedir esta cotización' : choice.product === 'software' ? 'Quiero que me contacten' : 'Pedir el precio'}
        </button>
      )}
      <div className={s.also}>
        {!saved && whatsapp('Escribir ya por WhatsApp', s.pdf)}
        {priced && <button type="button" onClick={onPdf} className={s.pdf}>Guardar en PDF</button>}
      </div>
    </div>
  );
}
