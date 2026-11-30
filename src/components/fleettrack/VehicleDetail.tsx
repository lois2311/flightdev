import type { ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';
import { ShiftBadge } from '@/components/fleettrack/FleetTable';
import { km, vehicleSummary, type Vehicle } from '@/content/fleettrack-sample';
import { cop } from '@/content/vendra-sample';
import s from './FleetPanel.module.css';

const Row = ({ k, children, className = '' }: { k: string; children: ReactNode; className?: string }) => (
  <div className={`flex items-baseline justify-between gap-4 py-2 ${className}`}>
    <dt className="text-muted">{k}</dt>
    <dd className="m-0 text-right">{children}</dd>
  </div>
);

/** A vehicle's record as FleetTrack shows it: driver, shift, documents, next maintenance and the week's numbers. */
export default function VehicleDetail({ v }: { v: Vehicle }) {
  const { nextText, overdue, net } = vehicleSummary(v);
  return (
    <section id="ft-detail" aria-labelledby="ft-detail-plate" className="rounded-xl border border-borde bg-superficie">
      <div key={v.plate} className={`flex flex-col gap-4 p-5 ${s.swap}`}>
        <div className="flex flex-col gap-1">
          <p id="ft-detail-plate" className="m-0 font-code text-xl font-semibold tracking-[.04em]">
            {v.plate}<span className="sr-only">, hoja de vida</span>
          </p>
          <p className="m-0 text-sm text-niebla">{v.model} · {km(v.km)}</p>
        </div>

        <div className="flex flex-col gap-2 border-t border-borde pt-4 text-sm">
          <span className="text-hueso">{v.driver}</span>
          <span className="flex flex-wrap items-center gap-2">
            <ShiftBadge shift={v.shift} />
            {v.route && <span className="text-niebla">{v.route}</span>}
          </span>
        </div>

        <dl className="m-0 divide-y divide-borde border-t border-borde text-sm">
          <Row k="SOAT vence">{v.soat}</Row>
          <Row k="Técnico-mecánica">{v.rtm}</Row>
          <div className="flex flex-col gap-0.5 py-2">
            <dt className="text-muted">Próximo mantenimiento</dt>
            <dd className="m-0 flex flex-wrap items-baseline justify-between gap-x-3">
              <span>{v.next.task}</span>
              <span className={`inline-flex items-center gap-1 text-xs ${overdue ? 'text-error' : 'text-muted'}`}>
                {overdue && <TriangleAlert aria-hidden="true" size={12} strokeWidth={2} />}
                {nextText}
              </span>
            </dd>
          </div>
        </dl>

        <div className="rounded-lg border border-borde bg-surf-400 px-4 py-2 text-sm">
          <p id="ft-week" className="m-0 pb-1 pt-2 font-code text-[11px] text-muted">ESTA SEMANA</p>
          <dl aria-labelledby="ft-week" className="m-0">
            <Row k="Ingresos"><span className="font-code tabular-nums">{cop(v.week.income)}</span></Row>
            <Row k="Gastos"><span className="font-code tabular-nums">{cop(v.week.expenses)}</span></Row>
            <Row k="Combustible"><span className="font-code tabular-nums">{cop(v.week.fuel)}</span></Row>
            <Row k="Neto" className="border-t border-borde"><span className="font-code font-semibold tabular-nums text-hueso">{cop(net)}</span></Row>
          </dl>
        </div>
      </div>
    </section>
  );
}
