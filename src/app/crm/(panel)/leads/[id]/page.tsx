import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Phone } from 'lucide-react';
import Progress from '@/components/crm/Progress';
import { LATE, PANEL, PRIMARY, ProductMark, QUIET, SOFT } from '@/components/crm/ui';
import WhatsApp from '@/components/crm/WhatsApp';
import { cop } from '@/content/pricing';
import { getLead } from '@/lib/crm/server';
import { bodyLines, dayOf, dueText, greeting, moment, quoteState, shortDate, wants, waNumber } from '@/lib/crm/view';

export const metadata: Metadata = { title: 'Ficha' };

const TITLE: Record<string, string> = { form_resubmission: 'Pidió otra cotización', form_submission: 'Llenó el formulario' };
const DETAIL: Record<string, string> = { points_of_sale: 'Puntos de venta', vehicles: 'Vehículos', drivers: 'Conductores' };

export default async function LeadPage({ params, searchParams }: PageProps<'/crm/leads/[id]'>) {
  const [{ id }, { con, etapa }] = await Promise.all([params, searchParams]), lead = await getLead(id);
  if (!lead) notFound();
  const now = Date.now(), q = lead.quote, state = quoteState(lead, now), step = lead.next?.dueAt ? dayOf(lead.next.dueAt) : null;
  const facts: [string, string | null][] = [
    ['Teléfono', lead.phone], ['Correo', lead.email], ['Negocio', lead.company], ['Tipo de negocio', lead.businessType],
    ...Object.entries(lead.details).filter(([, v]) => typeof v === 'string').map(([k, v]): [string, string] => [DETAIL[k] ?? k, v as string]),
    ['Llegó por', [lead.source, lead.landing === '/' ? 'portada' : lead.landing].filter(Boolean).join(', ') || 'Directo'],
    ['Autorizó sus datos', `${moment(lead.consentAt)}${lead.consentVersion === 'registro-equipo' ? ', registrado por el equipo' : ''}`],
    ['Acepta publicidad', lead.marketing ? 'Sí' : 'No'],
  ];
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-grotesk text-3xl font-bold tracking-tight [overflow-wrap:anywhere]">{lead.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2"><ProductMark pipeline={lead.pipeline} size={20} />{wants(lead)}<span className={SOFT}>en {lead.stageName.toLowerCase()}</span></p>
          {lead.next && !lead.won && !lead.lost && <p className={`mt-1 ${step && step < dayOf(now) ? `font-semibold ${LATE}` : ''}`}>Próximo paso: {lead.next.subject}{step && `, ${dueText(step, now)}`}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <WhatsApp id={lead.id} name={lead.name} phone={lead.phone} text={greeting(lead, lead.member, now)} className={PRIMARY}>Escribir por WhatsApp</WhatsApp>
          <a href={`tel:+${waNumber(lead.phone)}`} className={QUIET}><Phone size={18} aria-hidden="true" />Llamar</a>
        </div>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-6">
          <section aria-label="Registrar avance" className={PANEL}>
            <Progress key={`${lead.updatedAt}${con ?? ''}${etapa ?? ''}`} lead={lead} type={typeof con === 'string' ? con : undefined} stage={typeof etapa === 'string' ? etapa : undefined} due={dayOf(now + 2 * 864e5)} />
          </section>
          <section>
            <h2 className="text-lg font-semibold">Historial</h2>
            <ol className={`${PANEL} mt-2 divide-y divide-vuelo/10`}>
              {lead.history.map(h => (
                <li key={h.id} className="px-4 py-3">
                  <p className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-semibold">{h.type === 'task' ? `Próximo paso: ${h.subject}` : h.type === 'stage_change' ? `Pasó de ${h.subject}` : TITLE[h.type] && h.actor ? 'Nueva cotización' : TITLE[h.type] ?? h.subject}</span>
                    <span className={`text-sm ${SOFT}`}>{moment(h.at)}{h.actor && `, ${h.actor}`}</span></p>
                  {h.type === 'task' && h.dueAt && <p className={`text-[15px] ${SOFT}`}>{h.doneAt ? 'Hecho' : `Pendiente para ${dueText(dayOf(h.dueAt), now)}`}</p>}
                  {bodyLines(h).map((line, i) => <p key={i} className="mt-1 whitespace-pre-line text-[15px] [overflow-wrap:anywhere]">{line}</p>)}
                </li>
              ))}
              <li className="px-4 py-3"><p className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-semibold">Llegó {lead.source ? `por ${lead.source}` : 'a la página'}</span><span className={`text-sm ${SOFT}`}>{moment(lead.createdAt)}</span></p></li>
            </ol>
          </section>
        </div>

        <div className="grid gap-6">
          {q && (
            <section className={`${PANEL} p-4 sm:p-5`}>
              <h2 className="flex items-baseline justify-between gap-3 text-lg font-semibold">Cotización <span className="font-code text-sm font-normal">{q.number}</span></h2>
              {q.lines.length > 0 && <dl className="mt-3 grid gap-1.5 text-[15px]">
                {q.lines.map(l => <div key={l.label} className="flex justify-between gap-4"><dt>{l.label}</dt><dd className="tabular-nums">{cop(l.amount)}</dd></div>)}
                <div className="mt-1 flex justify-between gap-4 border-t border-vuelo/12 pt-2 text-base font-semibold"><dt>Primer pago</dt><dd className="tabular-nums">{cop(q.total!)}</dd></div>
              </dl>}
              <p className={`mt-3 text-[15px] ${SOFT}`}>{q.total === null ? 'Sin precio público: define el valor y envíaselo.' : q.note}</p>
              {q.valid_until && <p className={`mt-1 text-[15px] ${state === 'Vencida' ? `font-semibold ${LATE}` : SOFT}`}>{state === 'Vencida' ? 'Venció' : 'Vigente hasta'} el {shortDate(q.valid_until)}</p>}
              <Link href={`/crm/nuevo?de=${lead.id}`} className={`${QUIET} mt-4 w-full`}>Hacer otra cotización</Link>
            </section>
          )}
          <section className={`${PANEL} p-4 sm:p-5`}>
            <h2 className="text-lg font-semibold">Datos</h2>
            <dl className="mt-3 grid gap-2.5 text-[15px]">
              {facts.map(([k, v]) => v && <div key={k}><dt className={`text-sm ${SOFT}`}>{k}</dt><dd className="[overflow-wrap:anywhere]">{v}</dd></div>)}
            </dl>
            {lead.message && <><h3 className={`mt-3 text-sm ${SOFT}`}>Mensaje</h3><p className="whitespace-pre-line text-[15px] [overflow-wrap:anywhere]">{lead.message}</p></>}
          </section>
        </div>
      </div>
    </>
  );
}
