// The example sale as a DIAN electronic invoice: last screen of SaleJourney. Same items and total as the
// other cards; prices include IVA, so the base and the 19 % are split out of the total and always add up.
import VendraLogo from '@/components/vendra/VendraLogo';
import { SAMPLE_ITEMS, SAMPLE_TOTAL, cop } from '@/content/vendra-sample';

const BASE = Math.round(SAMPLE_TOTAL / 1.19);
// SHA-384 of the sample fields: the same shape and length (96 hex) as a real CUFE.
const CUFE = 'cccbb16ea3948b2ce6fad8bef3f0f8c23a02c315642cf4d197b8afb7c1980d7d1b1422d9db1bb902413ab0532e964bf4';
// In the order they fill in. `data-blank` is the empty slot each value lands on (SaleJourney animates both).
const FIELDS: [string, string][] = [
  ['Número', 'FE 10482'],
  ['Cliente', 'Consumidor final'],
  ['Subtotal', cop(BASE)],
  ['IVA 19%', cop(SAMPLE_TOTAL - BASE)],
  ['Total', cop(SAMPLE_TOTAL)],
  ['CUFE', `${CUFE.slice(0, 14)}…${CUFE.slice(-6)}`],
];

export default function Invoice() {
  return (
    <div className="w-[320px] max-w-full rounded-2xl bg-white p-5 text-[13px] text-noche shadow-[0_30px_60px_-28px_rgba(10,20,40,.6)]">
      <div className="flex items-center justify-between gap-3">
        <VendraLogo theme="light" size={18} />
        <span className="font-code text-[11px] text-noche/60">Datos de ejemplo</span>
      </div>
      <p className="mt-4 font-grotesk text-lg font-semibold leading-tight">Factura electrónica de venta</p>
      <ul className="mt-3 border-y border-dashed border-noche/20 py-2 font-code text-[11px] text-noche/70">
        {SAMPLE_ITEMS.map(i => (
          <li key={i.name} className="flex justify-between gap-2 py-0.5"><span className="truncate">{i.name}</span><span>{cop(i.price)}</span></li>
        ))}
      </ul>
      <dl className="mt-1 divide-y divide-noche/[.08]">
        {FIELDS.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 py-1.5 last:pb-0">
            <dt className="shrink-0 text-noche/60">{k}</dt>
            <dd className={`relative min-w-0 truncate font-code tabular-nums ${k === 'Total' ? 'text-[15px] font-bold' : ''}`}>
              <span data-blank aria-hidden="true" className="invisible absolute inset-0 origin-right rounded-sm bg-noche/10" />
              <span data-field>{v}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
