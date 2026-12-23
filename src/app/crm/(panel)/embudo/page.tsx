import type { Metadata } from 'next';
import Link from 'next/link';
import PipelineBoard, { type Card } from '@/components/crm/PipelineBoard';
import { ProductMark } from '@/components/crm/ui';
import { getBoard } from '@/lib/crm/server';
import { dayOf, dueText, PIPELINES, wants, worth, type Pipeline } from '@/lib/crm/view';

export const metadata: Metadata = { title: 'Embudo' };

export default async function PipelinePage({ searchParams }: PageProps<'/crm/embudo'>) {
  const { p } = await searchParams, { leads, stages } = await getBoard(), now = Date.now();
  const pipeline: Pipeline = typeof p === 'string' && Object.hasOwn(PIPELINES, p) ? (p as Pipeline) : 'vendra';
  const cards: Card[] = leads.filter(l => l.pipeline === pipeline).map(l => {
    const day = l.next?.dueAt ? dayOf(l.next.dueAt) : null, closed = l.won || l.lost;
    return {
      id: l.id, stage: l.stage, name: l.name, what: wants(l), worth: worth(l), amount: l.quote?.total ?? 0,
      step: closed ? '' : l.waitingSince ? 'Espera respuesta' : l.next ? `${l.next.subject}${day ? `, ${dueText(day, now)}` : ''}` : 'Sin próximo paso',
      late: !closed && !l.waitingSince && !!day && day < dayOf(now),
    };
  });
  return (
    <>
      <h1 className="font-grotesk text-3xl font-bold tracking-tight">Embudo</h1>
      <nav aria-label="Producto" className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(PIPELINES) as Pipeline[]).map(k => (
          <Link key={k} href={`/crm/embudo?p=${k}`} aria-current={k === pipeline ? 'true' : undefined}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-vuelo/20 bg-white py-1 pl-2 pr-3.5 text-[15px] hover:bg-vuelo/5 aria-[current]:border-enlace aria-[current]:bg-[#e8f1fd] aria-[current]:font-semibold">
            <ProductMark pipeline={k} size={20} />{PIPELINES[k]} <span className="tabular-nums text-vuelo/70">{leads.filter(l => l.pipeline === k && !l.won && !l.lost).length}</span>
          </Link>
        ))}
      </nav>
      {cards.length === 0 && <p className="mt-6 text-vuelo/70 md:hidden">Todavía no hay ventas de {PIPELINES[pipeline]}.</p>}
      <PipelineBoard stages={stages.filter(s => s.pipeline === pipeline)} cards={cards} />
      <p className="mt-3 text-sm text-vuelo/70">Los valores son el primer pago cotizado. Las ventas cerradas se ven aquí durante 90 días.</p>
    </>
  );
}
