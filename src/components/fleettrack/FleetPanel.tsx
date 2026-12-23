import { CalendarClock, Car, ChartColumn, Fuel, LayoutDashboard, Send, Target, Users, Wrench } from 'lucide-react';
import { FleetTrackMonogram } from '@/components/nexo/NexoMarks';
import FleetTable from '@/components/fleettrack/FleetTable';
import { FLEET_KPIS } from '@/content/fleettrack-sample';

// Sidebar mirrors the modules in products.ts; it is part of the picture, not navigation.
const MENU = [
  { Icon: LayoutDashboard, label: 'Panel', active: true },
  { Icon: Car, label: 'Vehículos' },
  { Icon: Users, label: 'Conductores' },
  { Icon: CalendarClock, label: 'Turnos y horarios' },
  { Icon: Wrench, label: 'Mantenimiento' },
  { Icon: Fuel, label: 'Ingresos y gastos' },
  { Icon: Send, label: 'Servicios' },
  { Icon: Target, label: 'Metas' },
  { Icon: ChartColumn, label: 'Reportes' },
];

/** FleetTrack Pro's admin panel rebuilt in HTML with sample data (replaces the command-center screenshot on its page). */
export default function FleetPanel() {
  return (
    <div className="overflow-hidden rounded-[18px] border border-borde bg-surf-400 text-hueso">
      <div className="flex items-center justify-between gap-4 border-b border-borde bg-noche px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <FleetTrackMonogram size={26} />
          <span className="font-grotesk text-base font-semibold tracking-[-.01em] text-hueso">FleetTrack</span>
          <span className="truncate text-sm text-muted max-sm:hidden">· Transportes del Eje</span>
        </div>
        <span className="shrink-0 rounded-md border border-borde px-2 py-1 font-code text-[11px] text-niebla">Datos de ejemplo</span>
      </div>

      <div className="xl:grid xl:grid-cols-[208px_minmax(0,1fr)]">
        <ul aria-label="Módulos del panel" className="m-0 hidden list-none flex-col gap-1 border-r border-borde bg-noche p-3 xl:flex">
          {MENU.map(({ Icon, label, active }) => (
            <li key={label} aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${active ? 'bg-surf-200 font-semibold text-hueso' : 'text-muted'}`}>
              <Icon aria-hidden="true" size={17} strokeWidth={1.7} className={active ? 'text-cielo-claro' : ''} />
              {label}
            </li>
          ))}
        </ul>

        <div className="flex min-w-0 flex-col gap-5 p-4 sm:p-6 xl:p-7">
          <div className="flex flex-col gap-1.5">
            <p className="m-0 font-code text-xs text-cielo-claro">Lunes 16 de noviembre · Manizales</p>
            <p className="m-0 font-grotesk text-2xl font-semibold tracking-[-.02em] sm:text-[28px]">Despacho del día</p>
          </div>

          <dl className="m-0 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-borde bg-borde lg:grid-cols-4">
            {FLEET_KPIS.map(k => (
              <div key={k.label} className="flex flex-col gap-1 bg-superficie p-4">
                <dt className="text-[13px] text-niebla">{k.label}</dt>
                <dd className="m-0 font-code text-lg font-semibold tabular-nums sm:text-2xl">{k.value}</dd>
                <dd className="m-0 text-xs text-muted">{k.note}</dd>
              </div>
            ))}
          </dl>

          <FleetTable />
        </div>
      </div>
    </div>
  );
}
