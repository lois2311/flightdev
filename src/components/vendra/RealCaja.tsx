'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { RotateCcw } from 'lucide-react';
import { DEFAULT_BUSINESS, SAMPLE_BUSINESSES, SAMPLE_CODE, SAMPLE_SETS, cop, type SampleBusiness } from '@/content/vendra-sample';
import { reducedMotion } from '@/lib/fx';
import s from './caja.module.css';

type Pay = 'efectivo' | 'nequi';
type Step = 0 | 1 | 2 | 3; // waiting for the code, sale loaded, payment chosen, paid

const PHONE = '(max-width: 767px)';
const DIR = '/vendra/caja-v1';
/** The captures are named by business (in SAMPLE_BUSINESSES order), step and payment. See docs/video/productos/publicar.py. */
const shot = (device: 'd' | 'm', biz: number, step: Step, pay: Pay) => `${DIR}/${device}-${biz}-${step}${step > 1 ? `-${pay}` : ''}.webp`;
/** Where each control sits in the captures: left, top, width, height in % for the computer and the phone. */
const at = (d: number[], m: number[]) => ({ '--dl': `${d[0]}%`, '--dt': `${d[1]}%`, '--dw': `${d[2]}%`, '--dh': `${d[3]}%`, '--ml': `${m[0]}%`, '--mt': `${m[1]}%`, '--mw': `${m[2]}%`, '--mh': `${m[3]}%` }) as CSSProperties;
const SPOT = {
  code: at([25, 43.25, 35.41, 7], [4.1, 41.47, 60.32, 6.64]),
  efectivo: at([74.14, 42.38, 11.84, 10.5], [3.59, 41.59, 45.38, 9.95]),
  nequi: at([86.6, 42.38, 11.84, 10.5], [51.03, 41.59, 45.38, 9.95]),
  cobrar: at([74.14, 91.25, 24.3, 7], [3.59, 84.95, 92.82, 6.64]),
};
const TODO = ['Código', 'Pago', 'Cobro'];

/** The real register, played on its own captures: type the code, choose the payment, charge. Example data only. */
export default function RealCaja() {
  const [biz, setBiz] = useState<SampleBusiness>(DEFAULT_BUSINESS);
  const [step, setStep] = useState<Step>(0);
  const [pay, setPay] = useState<Pay>('efectivo');
  const [code, setCode] = useState('');
  const [near, setNear] = useState(false);
  const root = useRef<HTMLDivElement>(null), typing = useRef(0);
  const { items, total } = SAMPLE_SETS[biz], k = SAMPLE_BUSINESSES.indexOf(biz);
  const wrong = code.length === 4 && code !== SAMPLE_CODE;

  // The other screens load when the register is about to be seen, so every tap answers at once.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '600px' });
    io.observe(root.current!);
    return () => { io.disconnect(); clearInterval(typing.current); };
  }, []);
  useEffect(() => {
    if (!near) return;
    const device = matchMedia(PHONE).matches ? 'm' : 'd';
    for (const url of [shot(device, k, 1, pay), ...(['efectivo', 'nequi'] as const).flatMap(p => [shot(device, k, 2, p), shot(device, k, 3, p)])]) new Image().src = url;
  }, [near, k]); // eslint-disable-line react-hooks/exhaustive-deps

  const focus = (name: string) => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-spot='${name}']`)?.focus({ preventScroll: true }));
  const type = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    setCode(digits);
    if (digits === SAMPLE_CODE) { setStep(1); focus('efectivo'); }
  };
  const dictate = () => {
    clearInterval(typing.current);
    if (reducedMotion()) return type(SAMPLE_CODE);
    let n = 0;
    setCode('');
    typing.current = window.setInterval(() => { type(SAMPLE_CODE.slice(0, ++n)); if (n === 4) clearInterval(typing.current); }, 170);
  };
  const choose = (p: Pay) => { setPay(p); setStep(2); };
  const reset = () => { clearInterval(typing.current); setCode(''); setStep(0); setPay('efectivo'); focus('code'); };

  const said = [
    wrong ? `No hay una venta con ese código. Prueba con ${SAMPLE_CODE}.` : `Un cliente llega a la caja con el código ${SAMPLE_CODE}.`,
    `Aparecen ${items.length} productos por ${cop(total)}. La caja no los volvió a escribir.`,
    pay === 'efectivo' ? `Paga en efectivo. Falta tocar Cobrar ${cop(total)}.` : `Paga por Nequi. Falta tocar Cobrar ${cop(total)}.`,
    `Cobrado: ${cop(total)}. La venta salió de los pendientes y la caja espera el siguiente código.`,
  ][step];

  return (
    <section id="pruebalo" aria-labelledby="caja-t" data-nav-field="dark" className="scene-dark gutter scroll-mt-20 bg-noche py-24 text-hueso lg:py-32">
      <div ref={root} className="mx-auto max-w-[1240px]">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 id="caja-t" className="h2">Usa la caja de Vendra</h2>
            <p className="m-0 mt-5 max-w-[50ch] text-lg leading-snug text-current/75">Estas son las pantallas del producto, con una venta de ejemplo. Cambia el negocio y cóbrala.</p>
          </div>
          <div role="group" aria-label="Tipo de negocio" className="flex flex-wrap gap-2">
            {SAMPLE_BUSINESSES.map(b => (
              <button key={b} type="button" aria-pressed={b === biz} onClick={() => setBiz(b)} className={s.biz}>{b}</button>
            ))}
          </div>
        </div>

        <ol className={s.steps}>
          {TODO.map((t, i) => <li key={t} aria-current={i === step ? 'step' : undefined} data-done={i < step || undefined}>{t}</li>)}
        </ol>

        <div className={s.foot}>
          <p role="status" className="m-0 text-lg leading-snug">{said}</p>
          {step === 0 && <button type="button" onClick={dictate} className="btn btn-primary">Escribir {SAMPLE_CODE}</button>}
          {step === 3 && <>
            <button type="button" onClick={reset} className="btn btn-secondary"><RotateCcw size={17} aria-hidden="true" /> Otra venta</button>
            <a href="#demo" data-track="product_cta_click" data-track-label="caja-pedir-demo" data-product="vendra" className="btn btn-primary">Pedir una demo</a>
          </>}
        </div>

        <div className={s.device}>
          <div className={s.screen}>
            <picture>
              <source media={PHONE} srcSet={shot('m', k, step, pay)} width={975} height={2110} />
              <img src={shot('d', k, step, pay)} width={1920} height={1200} loading="lazy"
                alt={['Caja de Vendra lista, con el campo del código vacío y la lista de ventas pendientes', `Venta ${SAMPLE_CODE} cargada en la caja`, `Venta ${SAMPLE_CODE} con la forma de pago escogida`, 'Comprobante de la venta cobrada'][step]} />
            </picture>
            {step === 0 && (
              <input data-spot="code" value={code} onChange={e => type(e.target.value)} inputMode="numeric" autoComplete="off" maxLength={4}
                aria-label="Código de factura de 4 dígitos" aria-invalid={wrong} className={`${s.spot} ${s.code}`} style={SPOT.code} />
            )}
            {(step === 1 || step === 2) && (['efectivo', 'nequi'] as const).map(p => (
              <button key={p} data-spot={p} type="button" onClick={() => choose(p)} aria-pressed={step === 2 && p === pay}
                className={s.spot} data-ask={step === 1 || undefined} style={SPOT[p]}>
                <span className="sr-only">{p === 'efectivo' ? 'Pagar en efectivo' : 'Pagar por transferencia con Nequi'}</span>
              </button>
            ))}
            {step === 2 && (
              <button data-spot="cobrar" data-ask="" type="button" onClick={() => setStep(3)} className={s.spot} style={SPOT.cobrar}>
                <span className="sr-only">Cobrar {cop(total)}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
