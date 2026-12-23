// The tariff: every price on the home's quote comes from here (amounts in COP). Sources and open questions:
// docs/FLIGHTDEV_COMMERCE_ROADMAP.md, section 6.
//
// Approved by the business on 2026-12-22 (no VAT is added). Set PRICES_APPROVED to
// false to pull the amounts: only `next dev` shows them then, and every build says "A cotizar" and leaves them out of the
// browser's code.
export const PRICES_APPROVED: boolean = true;
export const SHOW_PRICES = PRICES_APPROVED || process.env.NODE_ENV === 'development';

/** Said next to every price. It stays true only while each plan's `apart` names everything the client pays elsewhere. */
export const PRICE_PROMISE = ['El precio que ves es el que pagas.', 'No inflamos ningún valor ni sumamos IVA: la mensualidad, la instalación y lo que se paga aparte están escritos desde el inicio.'] as const;

export type ProductId = 'vendra' | 'software' | 'nexo';
export type Pay = 'mensual' | 'anual';
export type Plan = { id: string; name: string; includes: readonly string[]; monthly?: number; setup?: number; extra?: string; apart?: string };
type Product = { name: string; ask: string; plans: readonly Plan[]; preferred: string };

const AMOUNTS: Record<string, { monthly: number; setup?: number; extra?: string }> = process.env.NODE_ENV === 'production' && !PRICES_APPROVED ? {} : {
  esencial: { monthly: 59_900, setup: 250_000 },
  comercio: { monthly: 99_900, setup: 400_000, extra: '¿Necesitas más facturas? Hasta 20.000 documentos al año por $39.900 más al mes.' },
  conversa: { monthly: 269_900, setup: 600_000, extra: '¿Atiendes más chats? 500 respuestas adicionales de la IA por $89.900.' },
};

// Sellers and cashiers are never the limit: the 4-digit code only works if the whole floor sells. Documents and AI answers are.
const POINT = '1 punto de venta, vendedores y cajeros sin límite';
const EQUIPMENT = 'equipos como la impresora térmica, si los necesitas.';
const invoices = (n: string) => `Factura electrónica, hasta ${n} documentos al año`;

export const CATALOG: Record<ProductId, Product> = {
  vendra: {
    name: 'Vendra', ask: 'Elige el plan', preferred: 'comercio',
    plans: [
      { id: 'esencial', name: 'Esencial', ...AMOUNTS.esencial, apart: EQUIPMENT, includes: [POINT, invoices('400')] },
      { id: 'comercio', name: 'Comercio', ...AMOUNTS.comercio, apart: EQUIPMENT, includes: [POINT, 'Cotizaciones, cartera e inventario', invoices('2.500')] },
      { id: 'conversa', name: 'Conversa', ...AMOUNTS.conversa, apart: `los mensajes de WhatsApp que cobra Meta, y ${EQUIPMENT}`, includes: ['Todo lo de Comercio', 'WhatsApp con un vendedor de IA que toma pedidos, 1.000 respuestas al mes', 'CRM con seguimiento de cotizaciones, tareas y recompra', invoices('5.000')] },
      { id: 'puntos', name: 'Varios puntos', apart: EQUIPMENT, includes: ['Según tus puntos y tu temporada'] },
    ],
  },
  software: {
    name: 'FlightDev', ask: '¿Qué quieres construir?', preferred: 'interno',
    plans: [
      { id: 'interno', name: 'Software interno', includes: ['Aprobaciones, operaciones, inventarios, agendas'] },
      { id: 'portal', name: 'Portal para clientes', includes: ['Tus clientes consultan, solicitan o pagan sin llamar'] },
      { id: 'saas', name: 'Plataforma SaaS', includes: ['Producto multiempresa con roles y permisos'] },
      { id: 'modernizar', name: 'Modernizar una aplicación', includes: ['Pasarla a la web por etapas, sin parar la operación'] },
    ],
  },
  nexo: {
    name: 'Nexo Taller', ask: 'Elige el plan', preferred: 'profesional', // no public price: always "A cotizar"
    plans: [
      { id: 'basico', name: 'Básico', includes: ['3 usuarios', '150 órdenes al mes'] },
      { id: 'profesional', name: 'Profesional', includes: ['10 usuarios', '600 órdenes al mes'] },
      { id: 'empresa', name: 'Empresa', includes: ['Usuarios y órdenes sin límite'] },
    ],
  },
};

const YEARLY_DISCOUNT = 0.15;
export const planOf = (product: ProductId, id: string): Plan => CATALOG[product].plans.find(p => p.id === id) ?? CATALOG[product].plans[0];
export const cop = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('es-CO')}`;

export const QUOTE_DAYS = 15;

export type Quote = { total: number | null; lines: { label: string; amount: number }[]; note: string };

/** First payment for a plan. `total: null` means there is no public price: the page offers a conversation instead of a number. */
export function quote(product: ProductId, planId: string, pay: Pay, priced: boolean = SHOW_PRICES): Quote {
  const { monthly, setup } = planOf(product, planId);
  if (!monthly || !priced) {
    return { total: null, lines: [], note: product === 'software' ? 'Depende del alcance. Lo definimos en una conversación.' : 'Te enviamos el precio para tu negocio por WhatsApp.' };
  }
  const yearly = pay === 'anual', base = yearly ? monthly * 12 : monthly, discount = yearly ? Math.round(base * YEARLY_DISCOUNT) : 0;
  const lines = [
    { label: yearly ? `12 meses de ${cop(monthly)}` : 'Primer mes', amount: base },
    ...(discount ? [{ label: 'Descuento por pago anual', amount: -discount }] : []),
    ...(setup ? [{ label: 'Instalación, una sola vez', amount: setup }] : []),
  ];
  return {
    total: lines.reduce((sum, l) => sum + l.amount, 0),
    lines,
    note: yearly ? `Desde el segundo año, ${cop(base - discount)} al año.` : `Desde el segundo mes, ${cop(monthly)} al mes.`,
  };
}
