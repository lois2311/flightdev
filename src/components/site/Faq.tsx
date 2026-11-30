import { Plus } from 'lucide-react';
import JsonLd from './JsonLd';
import Scene, { type Tone } from './Scene';
import { faqLd } from '@/lib/seo';

/** Native disclosure FAQ (keyboard and no-JS friendly) plus FAQPage structured data. */
export default function Faq({ items, title = 'Preguntas frecuentes', tone = 'blanco' }: { items: readonly { q: string; a: string }[]; title?: string; tone?: Tone }) {
  return (
    <Scene tone={tone} labelledBy="faq-t">
      <JsonLd data={faqLd(items)} />
      <div className="grid gap-12 lg:grid-cols-12">
        <h2 id="faq-t" className="h2 lg:col-span-5">{title}</h2>
        <div className="border-t border-current/15 lg:col-span-7">
          {items.map(f => (
            <details key={f.q} className="group border-b border-current/15">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-6 font-grotesk text-xl font-semibold tracking-[-.01em] [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full border border-current/20 transition-transform group-open:rotate-45"><Plus size={18} /></span>
              </summary>
              <p className="m-0 max-w-[62ch] pb-7 text-lg leading-snug text-current/75">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Scene>
  );
}
