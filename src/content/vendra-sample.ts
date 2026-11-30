import type { VENDRA_BUSINESS } from '@/lib/leads/schema';

// Example sale shown in every Vendra illustration (PosDemo, home v4). Always labelled "datos de ejemplo".
export const SAMPLE_CODE = '6960';
export const SAMPLE_ITEMS = [
  { name: 'CINTA AISLANTE 18 MM', price: 4500 },
  { name: 'TORNILLO DRYWALL X100', price: 12500 },
  { name: 'BOMBILLO LED 9 W', price: 8000 },
];
const sum = (items: { price: number }[]) => items.reduce((s, i) => s + i.price, 0);
export const SAMPLE_TOTAL = sum(SAMPLE_ITEMS);
export const SAMPLE_PAYS = ['Efectivo', 'Nequi', 'Daviplata'];
export const cop = (n: number) => '$' + Math.round(n).toLocaleString('es-CO');

/** Business types the register demo can show; labels match VENDRA_BUSINESS minus "Otro comercio". */
export type SampleBusiness = Exclude<(typeof VENDRA_BUSINESS)[number], 'Otro comercio'>;
export const DEFAULT_BUSINESS: SampleBusiness = 'Ferretería';

/** One example sale per business type (same code everywhere). Prices in COP, example data only. */
const items = {
  'Tienda o minimercado': [
    { name: 'ARROZ BLANCO 1 KG', price: 5200 },
    { name: 'LECHE ENTERA BOLSA 1 L', price: 4800 },
    { name: 'HUEVOS AA X12', price: 9600 },
  ],
  'Ferretería': SAMPLE_ITEMS,
  'Restaurante o cafetería': [
    { name: 'ALMUERZO EJECUTIVO', price: 18000 },
    { name: 'JUGO NATURAL EN AGUA', price: 6000 },
    { name: 'TINTO GRANDE', price: 2500 },
  ],
  'Distribuidora': [
    { name: 'BULTO ARROZ 25 KG', price: 105000 },
    { name: 'CAJA ACEITE 1 L X12', price: 108000 },
    { name: 'PACA AGUA 600 ML X24', price: 24000 },
  ],
} satisfies Record<SampleBusiness, typeof SAMPLE_ITEMS>;

export const SAMPLE_SETS = Object.fromEntries(
  Object.entries(items).map(([k, v]) => [k, { items: v, total: sum(v) }]),
) as Record<SampleBusiness, { items: typeof SAMPLE_ITEMS; total: number }>;
export const SAMPLE_BUSINESSES = Object.keys(SAMPLE_SETS) as SampleBusiness[];
