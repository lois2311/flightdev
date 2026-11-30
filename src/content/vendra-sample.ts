// Example sale shown in every Vendra illustration (PosDemo, home v4). Always labelled "datos de ejemplo".
export const SAMPLE_CODE = '6960';
export const SAMPLE_ITEMS = [
  { name: 'CINTA AISLANTE 18 MM', price: 4500 },
  { name: 'TORNILLO DRYWALL X100', price: 12500 },
  { name: 'BOMBILLO LED 9 W', price: 8000 },
];
export const SAMPLE_TOTAL = SAMPLE_ITEMS.reduce((s, i) => s + i.price, 0);
export const SAMPLE_PAYS = ['Efectivo', 'Nequi', 'Daviplata'];
export const cop = (n: number) => '$' + Math.round(n).toLocaleString('es-CO');
