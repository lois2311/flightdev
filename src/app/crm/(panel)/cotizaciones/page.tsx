import type { Metadata } from 'next';
import Link from 'next/link';
import { PANEL, SOFT } from '@/components/crm/ui';
import { getBoard } from '@/lib/crm/server';
import { quoteState, shortDate, wants, worth, type QuoteState } from '@/lib/crm/view';

export const metadata: Metadata = { title: 'Cotizaciones' };

const TONE: Record<QuoteState, string> = {
  Vigente: 'bg-[#e8f1fd] text-[#164f9d]', Vencida: 'bg-[#fdece6] text-[#8f2f08]', 'Sin precio': 'bg-vuelo/8 text-vuelo', Ganada: 'bg-[#e9f5d3] text-[#36560e]', Perdida: 'bg-vuelo/8 text-vuelo/75',
};
const ORDER: QuoteState[] = ['Vigente', 'Sin precio', 'Vencida', 'Ganada', 'Perdida'];
const TH = 'px-4 py-2.5 font-semibold';

export default async function QuotesPage() {
  const { leads } = await getBoard(), now = Date.now();
  const rows = leads.filter(l => l.quote).map(l => ({ l, q: l.quote!, state: quoteState(l, now) }))
    .sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || (a.q.valid_until ?? '').localeCompare(b.q.valid_until ?? ''));
  return (
    <>
      <h1 className="font-grotesk text-3xl font-bold tracking-tight">Cotizaciones</h1>
      {rows.length === 0 ? <p className={`${PANEL} mt-6 p-5`}>Todavía no hay cotizaciones. Llegan solas desde la página, o <Link href="/crm/nuevo" className="font-semibold text-enlace underline">crea una</Link>.</p> : (
        <table className={`${PANEL} mt-5 w-full border-separate border-spacing-0 text-left text-[15px]`}>
          <thead className={SOFT}>
            <tr><th scope="col" className={TH}>Cliente</th><th scope="col" className={`${TH} max-md:hidden`}>Plan</th><th scope="col" className={`${TH} text-right max-md:hidden`}>Primer pago</th><th scope="col" className={`${TH} max-md:hidden`}>Vence</th><th scope="col" className={`${TH} max-md:text-right`}>Estado</th></tr>
          </thead>
          <tbody>
            {rows.map(({ l, q, state }) => (
              <tr key={l.id} className="relative hover:bg-[#f2f7fe] [&>td]:border-t [&>td]:border-vuelo/10">
                <td className="px-4 py-3"><Link href={`/crm/leads/${l.id}`} className="font-semibold after:absolute after:inset-0">{l.name}</Link><span className={`block font-code text-[13px] ${SOFT}`}>{q.number}</span><span className={`block md:hidden ${SOFT}`}>{wants(l)}</span></td>
                <td className="px-4 py-3 max-md:hidden">{wants(l)}{q.pay && <span className={SOFT}>, {q.pay}</span>}</td>
                <td className="px-4 py-3 text-right tabular-nums first-letter:uppercase max-md:hidden">{worth(l)}</td>
                <td className="whitespace-nowrap px-4 py-3 max-md:hidden">{q.valid_until ? shortDate(q.valid_until) : 'Sin fecha'}</td>
                <td className="px-4 py-3 max-md:text-right"><span className="mb-1 block tabular-nums first-letter:uppercase md:hidden">{worth(l)}</span><span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-sm font-semibold ${TONE[state]}`}>{state}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
