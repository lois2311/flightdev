// Example fleet shown in the FleetTrack Pro panel (components/fleettrack/FleetPanel). Always labelled "datos de ejemplo".
// Only what FleetTrack lists in products.ts: vehicles, drivers, shifts, documents, maintenance, income and expenses, services.
import { cop } from '@/content/vendra-sample';

export type Shift = 'servicio' | 'turno' | 'libre';
export const SHIFT_LABEL: Record<Shift, string> = { servicio: 'En servicio', turno: 'Turno abierto', libre: 'Sin turno' };

export type Vehicle = {
  plate: string;
  model: string;
  driver: string;
  shift: Shift;
  route?: string;
  km: number;
  alert?: { overdue: boolean; text: string };
  soat: string;
  rtm: string;
  next: { task: string; atKm: number };
  week: { income: number; expenses: number; fuel: number };
};

export const FLEET: Vehicle[] = [
  {
    plate: 'WPL-482', model: 'Kia Picanto 2021', driver: 'Marta Lucía Ospina', shift: 'libre', km: 48300,
    alert: { overdue: true, text: 'Aceite vencido' },
    soat: '14 mar 2027', rtm: '2 feb 2027', next: { task: 'Cambio de aceite', atKm: 46900 },
    week: { income: 1240000, expenses: 95000, fuel: 210000 },
  },
  {
    plate: 'UQF-917', model: 'Renault Logan 2020', driver: 'Andrés Rojas', shift: 'turno', km: 32580,
    alert: { overdue: false, text: 'SOAT en 11 días' },
    soat: '27 nov 2026', rtm: '9 jun 2027', next: { task: 'Alineación y balanceo', atKm: 35000 },
    week: { income: 1580000, expenses: 60000, fuel: 265000 },
  },
  {
    plate: 'SXM-764', model: 'Hyundai Accent 2019', driver: 'Camila Torres', shift: 'servicio', route: 'Manizales a Pereira', km: 77832,
    soat: '5 ago 2027', rtm: '30 abr 2027', next: { task: 'Cambio de pastillas de freno', atKm: 80000 },
    week: { income: 1910000, expenses: 140000, fuel: 330000 },
  },
  {
    plate: 'TJD-218', model: 'Chevrolet Onix 2023', driver: 'Pedro Jiménez', shift: 'servicio', route: 'Aeropuerto La Nubia a Chinchiná', km: 15200,
    soat: '19 ene 2027', rtm: 'No aplica hasta 2028', next: { task: 'Revisión de los 20.000 km', atKm: 20000 },
    week: { income: 1720000, expenses: 30000, fuel: 290000 },
  },
  {
    plate: 'KLR-305', model: 'Toyota Fortuner 2018', driver: 'Juan Pablo Henao', shift: 'libre', km: 102450,
    alert: { overdue: false, text: 'Tecnomecánica en 20 días' },
    soat: '11 may 2027', rtm: '6 dic 2026', next: { task: 'Cambio de correa de repartición', atKm: 105000 },
    week: { income: 860000, expenses: 320000, fuel: 240000 },
  },
  {
    plate: 'HNV-639', model: 'Renault Duster 2022', driver: 'Luisa Fernanda Gómez', shift: 'turno', km: 61020,
    soat: '23 sep 2027', rtm: '15 jul 2027', next: { task: 'Cambio de aceite', atKm: 65000 },
    week: { income: 1460000, expenses: 75000, fuel: 255000 },
  },
];

export const km = (n: number) => `${n.toLocaleString('es-CO')} km`;

const net = (v: Vehicle) => v.week.income - v.week.expenses - v.week.fuel;
const count = (f: (v: Vehicle) => boolean) => String(FLEET.filter(f).length);

export const FLEET_KPIS = [
  { label: 'Servicios en curso', value: count(v => v.shift === 'servicio'), note: 'asignados a un conductor' },
  { label: 'Vehículos en turno', value: count(v => v.shift !== 'libre'), note: `de ${FLEET.length} vehículos` },
  { label: 'Por vencer o vencidos', value: count(v => !!v.alert), note: 'documentos y mantenimiento' },
  { label: 'Neto de la semana', value: cop(FLEET.reduce((s, v) => s + net(v), 0)), note: 'ingresos menos gastos' },
];

/** What the detail view shows for one vehicle: maintenance distance and the week's numbers. */
export function vehicleSummary(v: Vehicle) {
  const toNext = v.next.atKm - v.km;
  return {
    nextText: toNext < 0 ? `Vencido hace ${km(-toNext)}` : `Faltan ${km(toNext)}`,
    overdue: toNext < 0,
    net: net(v),
  };
}
