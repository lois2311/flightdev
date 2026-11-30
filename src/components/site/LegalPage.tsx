import type { ReactNode } from 'react';
import Breadcrumbs from './Breadcrumbs';
import Scene, { BrandPage } from './Scene';

/** Long-form legal text. `pending` lists facts the business must supply before launch; they render visibly, never invented. */
export default function LegalPage({ title, path, version, pending, children }: { title: string; path: string; version: string; pending?: string[]; children: ReactNode }) {
  return (
    <BrandPage label="Legal">
      <Scene tone="nube" pad="pb-24 pt-32 lg:pt-44">
        <article className="mx-auto flex max-w-[760px] flex-col gap-8">
          <Breadcrumbs items={[{ name: title, path }]} />
          <header className="flex flex-col gap-4 border-b border-current/15 pb-8">
            <h1 className="m-0 font-grotesk text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-[.95] tracking-[-.04em]">{title}</h1>
            <span className="font-code text-xs text-current/60">Versión {version}</span>
          </header>
          {pending && pending.length > 0 && (
            <div role="note" className="rounded-xl border border-warn/60 bg-warn/15 px-5 py-4 text-sm leading-relaxed">
              <b>Pendiente de completar por FlightDev antes de la publicación definitiva:</b> {pending.join(', ')}.
            </div>
          )}
          <div className="prose-fd">{children}</div>
        </article>
      </Scene>
    </BrandPage>
  );
}
