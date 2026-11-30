import { ArrowUpRight } from 'lucide-react';
import AgCleanOpsDemo from './cleanops/AgCleanOpsDemo';
import Scene from './site/Scene';

const FACTS = [
  ['Cliente', 'AG Cleaning Service, Estados Unidos'],
  ['Estado', 'En producción'],
  ['Stack', 'Next.js 16, Supabase y Postgres, Stripe'],
  ['Idiomas', 'Español e inglés'],
] as const;

export default function AgCleanOpsSection() {
  return (
    <Scene tone="blanco" id="ag-clean-ops" labelledBy="ag-t">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <p className="eyebrow">Caso 01</p>
          <h2 id="ag-t" className="h2">Plataforma de reservas en producción para AG Clean Ops.</h2>
          <p className="m-0 max-w-[60ch] text-lg leading-snug text-current/75 [text-wrap:pretty]">
            Diseñamos y programamos la plataforma digital de <b className="font-semibold text-current">AG Cleaning Service</b>: cotizador según metros cuadrados y tipo de inmueble, reservas sin solapamiento de agenda, pagos con Stripe y un panel para gestionar las cuadrillas.
          </p>
          <a href="https://www.cleaningserviceag.com" target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-2 font-semibold text-(--accent) underline-offset-4 hover:underline">
            Visitar cleaningserviceag.com <ArrowUpRight size={18} aria-hidden="true" /><span className="sr-only"> (abre en una nueva pestaña)</span>
          </a>
        </div>
        <dl className="m-0 self-end border-t border-current/15 lg:col-span-4 lg:col-start-9">
          {FACTS.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 border-b border-current/15 py-3.5">
              <dt className="font-code text-xs uppercase tracking-[.1em] text-current/60">{k}</dt><dd className="m-0 font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-16"><AgCleanOpsDemo /></div>
    </Scene>
  );
}
