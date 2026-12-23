import type { Metadata } from 'next';
import Link from 'next/link';
import { LATE, PANEL, ProductMark, SOFT } from '@/components/crm/ui';
import WhatsApp from '@/components/crm/WhatsApp';
import { getBoard } from '@/lib/crm/server';
import { dayQueue, greeting, wants, worth, type Due } from '@/lib/crm/view';

export const metadata: Metadata = { title: 'Hoy' };

export default async function TodayPage() {
  const { leads, member } = await getBoard(), now = Date.now(), q = dayQueue(leads, now);
  const groups: [string, Due[]][] = [['Esperan respuesta', q.waiting], ['Para hoy o vencidos', q.due], ['Cotizaciones por vencer', q.expiring], ['Sin próximo paso', q.adrift]];
  const total = groups.reduce((n, [, g]) => n + g.length, 0);
  return (
    <>
      <h1 className="font-grotesk text-3xl font-bold tracking-tight">Hoy</h1>
      <p className={`mt-1 ${SOFT}`}>
        {total ? `${total === 1 ? '1 persona' : `${total} personas`} por atender.` : 'No hay nadie por atender.'}
        {q.later > 0 && ` ${q.later === 1 ? 'Otra venta tiene su paso' : `Otras ${q.later} ventas tienen su paso`} para más adelante.`}
      </p>
      {leads.length === 0 && <p className={`${PANEL} mt-6 p-5`}>Aquí aparecerá cada persona que pida una cotización en la página. Si alguien te escribió directo, <Link href="/crm/nuevo" className="font-semibold text-enlace underline">regístralo</Link>.</p>}
      {groups.map(([title, group]) => group.length > 0 && (
        <section key={title} className="mt-7">
          <h2 className="text-lg font-semibold">{title} <span className={`font-normal tabular-nums ${SOFT}`}>{group.length}</span></h2>
          <ul className={`${PANEL} mt-2 divide-y divide-vuelo/10`}>
            {group.map(({ lead, why, late }) => (
              <li key={lead.id} className="relative flex items-center gap-3 px-3 py-3 first:rounded-t-xl last:rounded-b-xl hover:bg-[#f2f7fe] sm:px-4">
                <ProductMark pipeline={lead.pipeline} />
                <div className="min-w-0 flex-1 md:grid md:grid-cols-[1.1fr_1fr_1.2fr] md:items-center md:gap-4">
                  <Link href={`/crm/leads/${lead.id}`} className="block truncate font-semibold after:absolute after:inset-0">{lead.name}{lead.company && <span className={`font-normal ${SOFT}`}>, {lead.company}</span>}</Link>
                  <p className={`truncate text-[15px] ${SOFT}`}>{wants(lead)}, <span className="tabular-nums">{worth(lead)}</span></p>
                  <p className={`text-[15px] ${late ? `font-semibold ${LATE}` : SOFT}`}>{why}</p>
                </div>
                <WhatsApp id={lead.id} name={lead.name} phone={lead.phone} text={greeting(lead, member, now)}
                  className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-vuelo/20 bg-white hover:bg-vuelo/5" />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
