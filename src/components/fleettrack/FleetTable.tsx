'use client';

import { useState } from 'react';
import { CalendarClock, ChevronRight, Circle, Clock, Route, TriangleAlert, type LucideIcon } from 'lucide-react';
import { FLEET, SHIFT_LABEL, km, type Shift, type Vehicle } from '@/content/fleettrack-sample';
import VehicleDetail from '@/components/fleettrack/VehicleDetail';

const SHIFT_STYLE: Record<Shift, { Icon: LucideIcon; cls: string }> = {
  servicio: { Icon: Route, cls: 'border-cielo/50 text-cielo-claro' },
  turno: { Icon: Clock, cls: 'border-niebla/40 text-hueso' },
  libre: { Icon: Circle, cls: 'border-borde text-muted' },
};

export function ShiftBadge({ shift }: { shift: Shift }) {
  const { Icon, cls } = SHIFT_STYLE[shift];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs ${cls}`}>
      <Icon aria-hidden="true" size={13} strokeWidth={2} />{SHIFT_LABEL[shift]}
    </span>
  );
}

export function AlertBadge({ alert }: { alert: NonNullable<Vehicle['alert']> }) {
  const Icon = alert.overdue ? TriangleAlert : CalendarClock;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs ${alert.overdue ? 'border-error/50 text-error' : 'border-warn/50 text-warn'}`}>
      <Icon aria-hidden="true" size={13} strokeWidth={2} className="shrink-0" />{alert.text}
    </span>
  );
}

/** Fleet availability: pick a vehicle to see its record (documents, next maintenance, week). Sample data only. */
export default function FleetTable() {
  const [plate, setPlate] = useState(FLEET[0].plate);
  const selected = FLEET.find(v => v.plate === plate) ?? FLEET[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 overflow-x-auto rounded-xl border border-borde lg:self-start">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="border-b border-borde bg-superficie px-4 py-3 text-left">
            <span className="font-semibold">Disponibilidad de la flota</span>
            <span className="ml-2 text-muted max-sm:block max-sm:ml-0">Elige un vehículo para ver su hoja de vida.</span>
          </caption>
          <thead className="font-code text-[11px] text-muted">
            <tr className="border-b border-borde">
              <th scope="col" className="px-3 py-2.5 font-normal sm:px-4">VEHÍCULO</th>
              <th scope="col" className="px-3 py-2.5 font-normal sm:px-4">ESTADO</th>
              <th scope="col" className="px-3 py-2.5 text-right font-normal sm:px-4 max-md:hidden">KILOMETRAJE</th>
            </tr>
          </thead>
          <tbody>
            {FLEET.map(v => {
              const on = v.plate === plate;
              return (
                <tr key={v.plate} className={`relative border-b border-borde transition-colors last:border-b-0 ${on ? 'bg-surf-200' : 'hover:bg-superficie'}`}>
                  <td className="px-3 py-2.5 align-top sm:px-4">
                    <button type="button" aria-pressed={on} aria-controls="ft-detail" onClick={() => setPlate(v.plate)}
                      className="flex items-center gap-1.5 rounded text-left after:absolute after:inset-0 after:content-['']">
                      <ChevronRight aria-hidden="true" size={15} strokeWidth={2.4} className={`-ml-1 shrink-0 text-cielo-claro transition-opacity ${on ? 'opacity-100' : 'opacity-0'}`} />
                      <span className="flex flex-col">
                        <span className="font-code font-semibold tracking-[.04em]">{v.plate}</span>
                        <span className="text-xs text-niebla sm:whitespace-nowrap">{v.driver}</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-3 py-2.5 align-top sm:px-4">
                    <span className="flex flex-wrap gap-1.5">
                      <ShiftBadge shift={v.shift} />
                      {v.alert && <AlertBadge alert={v.alert} />}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right sm:px-4 align-top font-code tabular-nums text-niebla max-md:hidden">{km(v.km)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <VehicleDetail v={selected} />
    </div>
  );
}
