'use client';

import { useOptimistic, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { moveStage } from '@/app/crm/actions';
import { cop } from '@/content/pricing';
import type { Stage } from '@/lib/crm/view';
import { LATE, Problem, SOFT } from './ui';

export type Card = { id: string; stage: string; name: string; what: string; worth: string; amount: number; step: string; late: boolean };

/** Drag with a mouse, or the stage list on every card: that one works by touch and keyboard too. */
export default function PipelineBoard({ stages, cards }: { stages: Stage[]; cards: Card[] }) {
  const router = useRouter();
  const [shown, place] = useOptimistic(cards, (list, m: { id: string; stage: string }) => list.map(c => (c.id === m.id ? { ...c, stage: m.stage } : c)));
  const [, start] = useTransition();
  const [over, setOver] = useState<string | null>(null);
  const [said, setSaid] = useState<{ ok?: string; error?: string }>({});

  const move = (id: string, to: Stage) => {
    const card = shown.find(c => c.id === id);
    if (!card || card.stage === to.key) return;
    if (to.lost) return router.push(`/crm/leads/${id}?etapa=${to.key}`); // a lost sale needs its reason
    start(async () => {
      place({ id, stage: to.key });
      const r = await moveStage(id, to.key);
      setSaid(r ? { error: r.error } : { ok: `${card.name} pasó a ${to.name}` });
    });
  };

  return (
    <>
      <Problem>{said.error}</Problem>
      <p role="status" className="sr-only">{said.ok}</p>
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-start md:gap-3 md:overflow-x-auto md:pb-4">
        {stages.map(st => {
          const here = shown.filter(c => c.stage === st.key), sum = here.reduce((n, c) => n + c.amount, 0);
          return (
            <section key={st.key} aria-label={`${st.name}, ${here.length}`}
              onDragOver={e => { e.preventDefault(); setOver(st.key); }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}
              onDrop={e => { e.preventDefault(); setOver(null); move(e.dataTransfer.getData('text/plain'), st); }}
              className={`rounded-xl p-2 md:shrink-0 ${here.length ? 'md:w-64' : 'md:w-36'} ${over === st.key ? 'bg-[#d8e7fb]' : 'bg-vuelo/6'} ${here.length ? '' : 'max-md:hidden'}`}>
              <h2 className="flex items-baseline justify-between gap-2 px-1.5 py-1 text-[15px] font-semibold"><span>{st.name}</span><span className="tabular-nums">{here.length}</span></h2>
              {sum > 0 && <p className={`px-1.5 pb-1 text-sm tabular-nums ${SOFT}`}>{cop(sum)}</p>}
              <ul className="mt-1 grid min-h-6 gap-2">
                {here.map(c => (
                  <li key={c.id} draggable onDragStart={e => { e.dataTransfer.setData('text/plain', c.id); e.dataTransfer.effectAllowed = 'move'; }}
                    className="rounded-lg border border-vuelo/12 bg-white p-3 md:cursor-grab md:active:cursor-grabbing">
                    <Link href={`/crm/leads/${c.id}`} draggable={false} className="-mx-1 block rounded px-1 font-semibold hover:text-enlace hover:underline">{c.name}</Link>
                    <p className={`text-sm ${SOFT}`}>{c.what}, <span className="tabular-nums">{c.worth}</span></p>
                    {c.step && <p className={`mt-1 text-sm ${c.late ? `font-semibold ${LATE}` : SOFT}`}>{c.step}</p>}
                    <select aria-label={`Etapa de ${c.name}`} value={c.stage} onChange={e => move(c.id, stages.find(s => s.key === e.target.value)!)}
                      className="mt-2 min-h-9 w-full rounded-md border border-vuelo/20 bg-white px-2 text-sm max-md:min-h-11 max-md:text-base">
                      {stages.map(s => <option key={s.key} value={s.key}>{s.name}</option>)}
                    </select>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
