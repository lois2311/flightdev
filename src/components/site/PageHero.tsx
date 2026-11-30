import type { ReactNode } from 'react';
import Breadcrumbs from './Breadcrumbs';
import Scene, { type Tone } from './Scene';
import type { Crumb } from '@/lib/seo';

/** Inner-page opening in the home's language: breadcrumbs, one big grotesk H1, a lead, up to two actions and an optional object. */
export default function PageHero({ crumbs, eyebrow, title, lead, actions, aside, tone = 'nube' }: {
  crumbs: Crumb[]; eyebrow?: string; title: ReactNode; lead: string; actions?: ReactNode; aside?: ReactNode; tone?: Tone;
}) {
  return (
    <Scene tone={tone} pad="pb-20 pt-32 lg:pb-28 lg:pt-44">
      <div className="grid items-end gap-14 lg:grid-cols-12">
        <div className={`flex min-w-0 flex-col gap-6 ${aside ? 'lg:col-span-7' : 'lg:col-span-10'}`}>
          <Breadcrumbs items={crumbs} />
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="m-0 font-grotesk text-[clamp(2.8rem,6.2vw,6.4rem)] font-semibold leading-[.92] tracking-[-.045em] [text-wrap:balance]">{title}</h1>
          <p className="m-0 max-w-[58ch] text-lg leading-snug text-current/75 lg:text-xl [text-wrap:pretty]">{lead}</p>
          {actions && <div className="flex flex-wrap items-center gap-3 pt-2">{actions}</div>}
        </div>
        {aside && <div className="min-w-0 lg:col-span-5">{aside}</div>}
      </div>
    </Scene>
  );
}
