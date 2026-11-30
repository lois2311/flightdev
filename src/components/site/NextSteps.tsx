import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Cta from '../ui/Cta';
import Scene from './Scene';

type Step = { href: string; label: string; text: string };

/** End of a home: where to go next, so the scroll always lands somewhere. The first step is the main path and gets the wide door. */
export default function NextSteps({ title, steps, cta = 'Cuéntanos tu proyecto' }: { title: string; steps: Step[]; cta?: string }) {
  return (
    <Scene tone="noche" labelledBy="sigue-t">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <h2 id="sigue-t" className="h2 max-w-[14ch]">{title}</h2>
        <Cta href="/contacto" label={cta} track="click_contact" />
      </div>
      <ul className="m-0 mt-14 grid list-none gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 p-0 lg:grid-cols-12">
        {steps.map((s, i) => (
          <li key={s.href} className={`bg-noche ${i === 0 ? 'lg:col-span-6' : 'lg:col-span-3'}`}>
            <Link href={s.href} className="group flex h-full min-h-56 flex-col justify-between gap-10 p-8 transition-colors hover:bg-white/[.04] lg:p-10">
              <ArrowUpRight size={32} aria-hidden="true" className="text-(--accent) transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
              <span>
                <span className="block font-grotesk text-[clamp(1.7rem,2.6vw,2.4rem)] font-semibold leading-none tracking-[-.03em]">{s.label}</span>
                <span className="mt-3 block leading-snug text-current/70">{s.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Scene>
  );
}
