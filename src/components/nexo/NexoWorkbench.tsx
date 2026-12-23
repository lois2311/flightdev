'use client';

import { useState } from 'react';
import { CalendarClock, Car, Check, ChevronRight, ClipboardCheck, Receipt, Users, Wrench } from 'lucide-react';
import FleetPanel from '@/components/fleettrack/FleetPanel';
import { FleetTrackMonogram, NexoTallerMonogram } from './NexoMarks';

type StageIndex = 0 | 1 | 2 | 3 | 4;

type WorkOrder = {
  id: string;
  bay: string;
  time: string;
  plate: string;
  vehicle: string;
  customer: string;
  km: string;
  service: string;
  total: string;
  stage: StageIndex;
  note: string;
};

const STAGES = ['Recepción', 'Diagnóstico', 'Cotización', 'Reparación', 'Entrega'] as const;

const STAGE_STATUS: Record<StageIndex, { label: string; tone: 'info' | 'warning' | 'accent' | 'success'; nextHint: string }> = {
  0: { label: 'En recepción', tone: 'info', nextHint: 'Registrar fotos de ingreso y pasar a diagnóstico' },
  1: { label: 'En diagnóstico', tone: 'info', nextHint: 'Cargar hallazgos del técnico y armar cotización' },
  2: { label: 'Esperando aprobación', tone: 'warning', nextHint: 'Enviar enlace de cotización por WhatsApp al cliente' },
  3: { label: 'En bahía', tone: 'accent', nextHint: 'Repuestos descontados del inventario, lista para prueba' },
  4: { label: 'Lista para entrega', tone: 'success', nextHint: 'Emitir factura electrónica DIAN y entregar llaves' },
};

const BADGE_CLS = {
  info: 'bg-nx-info-bg text-cielo-claro',
  warning: 'bg-nx-warning-bg text-nx-warning-fg',
  accent: 'bg-chispa-subtle text-chispa-subtle-fg',
  success: 'bg-nx-success-bg text-nx-success-fg',
} as const;

const INITIAL_ORDERS: WorkOrder[] = [
  {
    id: 'OT-0482',
    bay: 'Bahía 3',
    time: '09:42',
    plate: 'KLM 482',
    vehicle: 'Mazda 3 Touring',
    customer: 'Carolina Ríos',
    km: '45.210 km',
    service: 'Cambio de pastillas y rectificación de discos',
    total: '$1.840.000',
    stage: 3,
    note: 'Cotización aprobada por WhatsApp a las 09:15. Repuestos entregados en bahía.',
  },
  {
    id: 'OT-0485',
    bay: 'Bahía 1',
    time: '10:05',
    plate: 'HTR 914',
    vehicle: 'Chevrolet NHR (Flota)',
    customer: 'Transportes del Eje',
    km: '118.400 km',
    service: 'Mantenimiento preventivo 120.000 km',
    total: '$2.460.000',
    stage: 2,
    note: 'Orden creada desde FleetTrack. Falta aprobación de correa de accesorios.',
  },
  {
    id: 'OT-0487',
    bay: 'Bahía 2',
    time: '10:28',
    plate: 'JXP 309',
    vehicle: 'Toyota Hilux 4x4',
    customer: 'Inversiones Caldas',
    km: '72.890 km',
    service: 'Diagnóstico tren delantero y alineación',
    total: '$920.000',
    stage: 1,
    note: 'Inspección visual completa con 8 fotos anotadas de ingreso.',
  },
  {
    id: 'OT-0490',
    bay: 'Entrega',
    time: '11:10',
    plate: 'BCN 612',
    vehicle: 'Renault Duster',
    customer: 'Andrés Mejía',
    km: '31.500 km',
    service: 'Sincronización y cambio de aceite sintético',
    total: '$680.000',
    stage: 4,
    note: 'Factura electrónica DIAN emitida. Encuesta lista para envío al entregar.',
  },
];

const TALLER_MENU = [
  { Icon: ClipboardCheck, label: 'Órdenes de trabajo', active: true },
  { Icon: Car, label: 'Recepción en bahía' },
  { Icon: Wrench, label: 'Inspecciones' },
  { Icon: Receipt, label: 'Cotizaciones y DIAN' },
  { Icon: Users, label: 'CRM y WhatsApp' },
  { Icon: CalendarClock, label: 'Agenda y citas' },
];

function Placa({ code, compact = false }: { code: string; compact?: boolean }) {
  return (
    <span className={`inline-flex shrink-0 flex-col items-center justify-center rounded-[6px] border-2 border-[#111111] bg-placa font-code font-bold tracking-[.06em] text-[#111111] shadow-[inset_0_0_0_2px_var(--color-placa-filete)] ${compact ? 'min-w-[76px] px-2 py-1 text-sm leading-4' : 'min-w-[96px] px-3 py-1 text-lg leading-[22px]'}`}>
      <span>{code}</span>
      {!compact && <span className="text-[8px] font-semibold leading-[10px] tracking-[.26em]">COLOMBIA</span>}
    </span>
  );
}

/** Interactive dual product preview: switch between Nexo Taller (Chispa) and FleetTrack (Ruta). */
export default function NexoWorkbench() {
  const [mode, setMode] = useState<'taller' | 'fleettrack'>('taller');
  const [orders, setOrders] = useState<WorkOrder[]>(INITIAL_ORDERS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_ORDERS[0].id);

  const selected = orders.find(o => o.id === selectedId) ?? orders[0];
  const status = STAGE_STATUS[selected.stage];

  const advanceStage = () => {
    setOrders(prev => prev.map(o => {
      if (o.id !== selected.id) return o;
      const next = ((o.stage + 1) % 5) as StageIndex;
      return { ...o, stage: next };
    }));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label="Módulos de Nexo" className="inline-flex rounded-[12px] border border-white/10 bg-nexo-superficie p-1">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'taller'}
            onClick={() => setMode('taller')}
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] px-4 text-sm font-medium transition-colors duration-150 ${mode === 'taller' ? 'bg-chispa font-semibold text-nexo-noche' : 'text-niebla hover:bg-nexo-seleccion hover:text-hueso'}`}
          >
            <NexoTallerMonogram size={18} />
            Nexo Taller
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'fleettrack'}
            onClick={() => setMode('fleettrack')}
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] px-4 text-sm font-medium transition-colors duration-150 ${mode === 'fleettrack' ? 'bg-ruta font-semibold text-white' : 'text-niebla hover:bg-nexo-seleccion hover:text-hueso'}`}
          >
            <FleetTrackMonogram size={18} />
            FleetTrack
          </button>
        </div>

        <p className="m-0 text-sm text-niebla">
          {mode === 'taller' ? 'Elige una orden de trabajo o avanza su etapa' : 'Elige un vehículo para consultar su hoja de vida'}
        </p>
      </div>

      {mode === 'taller' ? (
        <div className="overflow-hidden rounded-[20px] border border-white/10 bg-nexo-noche text-hueso">
          <div className="flex h-14 items-center justify-between gap-4 border-b border-white/10 bg-nexo-superficie px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <NexoTallerMonogram size={24} />
              <span className="font-grotesk text-base font-semibold">Nexo Taller</span>
              <span className="truncate text-sm text-niebla max-sm:hidden">· Centro Automotriz del Eje</span>
            </div>
            <span className="shrink-0 font-code text-xs text-niebla">Datos de ejemplo</span>
          </div>

          <div className="xl:grid xl:grid-cols-[240px_minmax(0,1fr)]">
            <ul aria-label="Módulos de Nexo Taller" className="m-0 hidden list-none flex-col gap-1 border-r border-white/10 bg-nexo-noche p-4 xl:flex">
              {TALLER_MENU.map(({ Icon, label, active }) => (
                <li key={label} aria-current={active ? 'page' : undefined}
                  className={`flex h-9 items-center gap-3 rounded-[8px] px-3 text-sm ${active ? 'bg-nexo-seleccion font-medium text-hueso shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]' : 'text-niebla'}`}>
                  <Icon aria-hidden="true" size={16} strokeWidth={1.5} className={active ? 'shrink-0 text-chispa' : 'shrink-0 text-niebla'} />
                  <span>{label}</span>
                </li>
              ))}
            </ul>

            <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-12">
              <div className="flex min-w-0 flex-col gap-3 lg:col-span-6">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="m-0 font-grotesk text-lg font-medium text-hueso">Bahías activas hoy</p>
                  <span className="font-code text-xs tabular-nums text-niebla">4 OT en curso</span>
                </div>

                <div className="flex flex-col gap-2">
                  {orders.map(o => {
                    const active = o.id === selected.id;
                    const st = STAGE_STATUS[o.stage];
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setSelectedId(o.id)}
                        aria-pressed={active}
                        className={`relative flex w-full cursor-pointer flex-col gap-3 overflow-hidden rounded-[12px] border p-4 text-left transition-colors duration-150 ${active ? 'border-white/15 bg-nexo-seleccion shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]' : 'border-white/8 bg-nexo-superficie hover:bg-nexo-seleccion/60'}`}
                      >
                        {active && <span className="absolute inset-y-3 left-0 w-[3px] rounded-r bg-chispa" aria-hidden="true" />}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-code text-xs tabular-nums text-niebla">{o.id} · {o.bay} · {o.time}</span>
                          <span className={`inline-flex h-6 items-center gap-1.5 rounded-[6px] px-2 font-code text-[11px] font-medium ${BADGE_CLS[st.tone]}`}>
                            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                            {st.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Placa code={o.plate} compact />
                          <div className="min-w-0 flex-1">
                            <p className="m-0 truncate text-[15px] font-medium text-hueso">{o.service}</p>
                            <p className="m-0 truncate text-[13px] text-niebla">{o.vehicle} · {o.customer} · <span className="font-code tabular-nums">{o.km}</span></p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <article className="flex min-w-0 flex-col justify-between gap-6 rounded-[12px] border border-white/10 bg-nexo-superficie p-5 lg:col-span-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-code text-xs tabular-nums text-niebla">{selected.id} · {selected.bay} · {selected.time}</span>
                    <span className={`inline-flex h-6 items-center gap-1.5 rounded-[6px] px-2 font-code text-[11px] font-medium ${BADGE_CLS[status.tone]}`}>
                      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                      {status.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <Placa code={selected.plate} />
                    <div className="min-w-0 flex-1">
                      <p className="m-0 font-grotesk text-xl font-medium leading-snug text-hueso">{selected.service}</p>
                      <p className="m-0 mt-1 text-sm text-niebla">{selected.vehicle} · {selected.customer} · <span className="font-code tabular-nums">{selected.km}</span></p>
                    </div>
                  </div>

                  <ol aria-label="Etapas de la orden de trabajo" className="m-0 flex list-none gap-2 p-0 pt-2">
                    {STAGES.map((stageName, idx) => {
                      const done = idx < selected.stage;
                      const current = idx === selected.stage;
                      return (
                        <li key={stageName} className="flex min-w-0 flex-1 flex-col gap-2">
                          <span
                            className={`block h-1.5 rounded-[2px] transition-colors duration-200 ${current ? 'bg-chispa' : done ? 'bg-chispa/50' : 'bg-white/10'}`}
                            aria-hidden="true"
                          />
                          <span className={`truncate text-[11px] ${current ? 'font-medium text-chispa' : 'text-niebla'}`}>
                            {stageName}
                          </span>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="rounded-[8px] border border-white/8 bg-nexo-noche p-4">
                    <p className="m-0 text-xs text-niebla">Estado en bahía</p>
                    <p className="m-0 mt-2 text-sm leading-relaxed text-hueso">{selected.note}</p>
                    <p className="m-0 mt-2 text-xs text-chispa">{status.nextHint}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                  <div>
                    <span className="block text-xs text-niebla">Total cotizado</span>
                    <span className="font-code text-2xl font-medium tabular-nums text-hueso">{selected.total}</span>
                  </div>
                  <button
                    type="button"
                    onClick={advanceStage}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-chispa px-4 text-sm font-semibold text-nexo-noche transition-[background-color,transform] duration-150 hover:bg-chispa-hover active:scale-[0.98]"
                  >
                    {selected.stage === 4 ? (
                      <>
                        <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                        Reiniciar flujo
                      </>
                    ) : (
                      <>
                        Avanzar a {STAGES[selected.stage + 1]}
                        <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </article>
            </div>
          </div>
        </div>
      ) : (
        <div data-product="fleettrack">
          <FleetPanel />
        </div>
      )}
    </div>
  );
}
