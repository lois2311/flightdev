// Vendra caja screens, rebuilt from the real app (pos.pirotecnia: CartPanel, CodeDisplay, CheckoutPanel, CobroExitoso)
// with the shared example sale. Decorative copies: the page states they are example data.
import { Check, Printer, Smartphone } from 'lucide-react';
import VendraLogo from '@/components/vendra/VendraLogo';
import { SAMPLE_CODE, SAMPLE_ITEMS, SAMPLE_PAYS, SAMPLE_TOTAL, cop } from '@/content/vendra-sample';

type Div = React.HTMLAttributes<HTMLDivElement>;
const shell = 'rounded-2xl border border-white/10 bg-superficie text-hueso shadow-[0_30px_60px_-28px_rgba(10,20,40,.6)]';
const label = 'font-ui text-[11px] font-medium uppercase tracking-[.08em] text-muted';

export function OrderCard({ className = '', ...rest }: Div) {
  return (
    <div {...rest} className={`${shell} w-[300px] p-5 ${className}`}>
      <div className="flex items-center justify-between">
        <VendraLogo size={18} />
        <span className="inline-flex items-center gap-1.5 text-xs text-muted"><Smartphone size={13} aria-hidden="true" /> Vendedor</span>
      </div>
      <p className={`${label} mt-5`}>Pedido</p>
      <ul className="mt-2 divide-y divide-white/[.06]">
        {SAMPLE_ITEMS.map(i => (
          <li data-item key={i.name} className="flex justify-between gap-3 py-2 text-[13px]">
            <span className="truncate">{i.name}</span>
            <span className="font-code tabular-nums text-niebla">{cop(i.price)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-sm text-muted">Total</span>
        <span className="font-code text-xl font-bold tabular-nums">{cop(SAMPLE_TOTAL)}</span>
      </div>
      <div className="mt-4 grid h-11 place-items-center rounded-xl bg-voltaje text-sm font-semibold text-noche">Generar código</div>
    </div>
  );
}

export function CodeCard({ className = '', ...rest }: Div) {
  return (
    <div {...rest} className={`${shell} w-[300px] p-6 text-center ${className}`}>
      <p className="text-sm font-medium text-niebla">Código de factura</p>
      <div className="mx-auto mt-3 flex w-fit gap-2.5 rounded-xl border-2 border-voltaje bg-voltaje/5 px-6 py-4">
        {SAMPLE_CODE.split('').map((d, i) => (
          <span data-digit key={i} className="inline-block font-code text-5xl font-bold tabular-nums leading-none text-voltaje">{d}</span>
        ))}
      </div>
      <p className="mx-auto mt-4 max-w-[220px] text-xs text-muted">Dile este código al cliente para que pague en la caja.</p>
    </div>
  );
}

export function PayCard({ className = '', ...rest }: Div) {
  return (
    <div {...rest} className={`${shell} w-[320px] p-5 ${className}`}>
      <div className="flex items-baseline justify-between">
        <span className={label}>Factura</span>
        <span className="font-code text-lg font-bold tracking-[.2em]">#{SAMPLE_CODE}</span>
      </div>
      <div className="mt-4 rounded-xl border border-white/10 bg-surf-400 p-4 text-center">
        <span className={label}>Total a cobrar</span>
        <div className="font-code text-3xl font-bold tabular-nums text-voltaje">{cop(SAMPLE_TOTAL)}</div>
      </div>
      <p className={`${label} mt-4`}>Forma de pago</p>
      <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
        {SAMPLE_PAYS.map(p => (
          <span data-pay={p} key={p} className={`rounded-lg border px-1 py-3 text-center ${p === 'Nequi' ? 'border-voltaje/60 bg-voltaje/12 text-voltaje-hover' : 'border-white/10 text-niebla'}`}>{p}</span>
        ))}
      </div>
      <div className="mt-4 grid h-11 place-items-center rounded-xl bg-voltaje text-sm font-semibold text-noche">Cobrar {cop(SAMPLE_TOTAL)}</div>
    </div>
  );
}

export function PaidCard({ className = '', ...rest }: Div) {
  const rows: [string, React.ReactNode][] = [
    ['Comprobante interno', <span key="c" className="font-code tracking-[.2em] text-voltaje">{SAMPLE_CODE}</span>],
    ['Forma de pago', 'Transferencia · Nequi'],
    ['Caja', 'Caja 1'],
  ];
  return (
    <div {...rest} className={`${shell} w-[300px] p-5 ${className}`}>
      <div className="flex flex-col items-center text-center">
        <VendraLogo variant="symbol" size={40} title="Cobro exitoso" />
        <p className="mt-2 font-grotesk text-2xl font-bold text-voltaje">¡Cobrado!</p>
        <p className="text-xs text-muted">El pago quedó registrado en esta caja.</p>
      </div>
      <dl className="mt-4 divide-y divide-white/[.06] text-[13px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 py-2"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>
        ))}
        <div className="flex justify-between gap-3 pt-2.5"><dt className="font-semibold">Total cobrado</dt><dd className="font-code font-bold tabular-nums">{cop(SAMPLE_TOTAL)}</dd></div>
      </dl>
    </div>
  );
}

/** Thermal receipt coming out of the printer slot. `data-paper` is the part that slides out. */
export function Receipt({ className = '', ...rest }: Div) {
  return (
    <div {...rest} className={`w-[280px] ${className}`}>
      <div className="relative z-10 flex h-14 items-center justify-between rounded-t-2xl rounded-b-md bg-[#1a2c48] px-5 text-niebla">
        <span className="inline-flex items-center gap-2 text-xs"><Printer size={15} aria-hidden="true" /> Impresora térmica</span>
        <span className="h-1.5 w-1.5 rounded-full bg-voltaje" />
      </div>
      <div className="relative -mt-1 overflow-hidden px-4">
        <div data-paper className="bg-white px-5 pb-6 pt-5 font-code text-[11px] leading-relaxed text-black [clip-path:polygon(0_0,100%_0,100%_calc(100%-6px),95%_100%,90%_calc(100%-6px),85%_100%,80%_calc(100%-6px),75%_100%,70%_calc(100%-6px),65%_100%,60%_calc(100%-6px),55%_100%,50%_calc(100%-6px),45%_100%,40%_calc(100%-6px),35%_100%,30%_calc(100%-6px),25%_100%,20%_calc(100%-6px),15%_100%,10%_calc(100%-6px),5%_100%,0_calc(100%-6px))]">
          <div className="flex justify-center"><VendraLogo variant="thermal" size={20} /></div>
          <p className="mt-2 text-center">PUNTO CENTRO · CAJA 1</p>
          <p className="border-b border-dashed border-black/40 pb-2 text-center">COMPROBANTE {SAMPLE_CODE}</p>
          {SAMPLE_ITEMS.map(i => (
            <p key={i.name} className="mt-1.5 flex justify-between gap-2"><span className="truncate">{i.name}</span><span>{cop(i.price)}</span></p>
          ))}
          <p className="mt-2 flex justify-between border-t border-dashed border-black/40 pt-2 text-[13px] font-bold"><span>TOTAL</span><span>{cop(SAMPLE_TOTAL)}</span></p>
          <p className="mt-1 flex justify-between"><span>TRANSFERENCIA</span><span>NEQUI</span></p>
          <p className="mt-3 inline-flex w-full items-center justify-center gap-1"><Check size={12} aria-hidden="true" /> GRACIAS POR SU COMPRA</p>
        </div>
      </div>
    </div>
  );
}
