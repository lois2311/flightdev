import { Check } from 'lucide-react';
import LeadForm from './LeadForm';
import Scene from '../site/Scene';
import type { Product } from '@/lib/leads/schema';

/** Page-level form block on a Noche field: a short promise on the left, the form on the right. Anchored at #demo. */
export default function LeadSection({ id = 'demo', title, text, points, product, formName }: {
  id?: string; title: string; text: string; points: string[]; product?: Product; formName: string;
}) {
  return (
    <Scene tone="noche" id={id} labelledBy={`${id}-title`}>
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-5">
          <h2 id={`${id}-title`} className="h2">{title}</h2>
          <p className="m-0 text-lg leading-snug text-current/75">{text}</p>
          <ul className="m-0 mt-2 flex list-none flex-col gap-3 p-0 text-current/85">
            {points.map(p => <li key={p} className="flex gap-3"><Check size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-(--accent)" />{p}</li>)}
          </ul>
        </div>
        <div className="lg:col-span-7"><LeadForm product={product} formName={formName} /></div>
      </div>
    </Scene>
  );
}
