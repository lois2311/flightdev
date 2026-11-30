'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import VendraLogo from '@/components/vendra/VendraLogo';
import Vendi, { type Expresion } from '@/components/vendra/Vendi';
import { DEFAULT_BUSINESS, SAMPLE_BUSINESSES, SAMPLE_CODE, SAMPLE_PAYS, SAMPLE_SETS, cop, type SampleBusiness } from '@/content/vendra-sample';
import { reducedMotion } from '@/lib/fx';
import s from './ui.module.css';

gsap.registerPlugin(ScrollTrigger);

type Status = 'idle' | 'notfound' | 'found' | 'paid';
const MOOD: Record<Status, Expresion> = { idle: 'listo', notfound: 'error', found: 'cobrando', paid: 'celebra' };
const NOT_FOUND = `No hay una venta con ese código. Prueba con ${SAMPLE_CODE}.`;
const statusText = (status: Status, count: number, total: number) => ({
  idle: '',
  notfound: NOT_FOUND,
  found: `Venta #${SAMPLE_CODE} cargada: ${count} productos por ${cop(total)}.`,
  paid: `Venta cobrada: ${cop(total)}.`,
})[status];

/**
 * Scene 3: try it. A working mock of Vendra's cash register inside a monitor. Sample data only.
 * `initialBusiness` lets a segment page open the demo on its own kind of business.
 */
export default function TryCaja({ initialBusiness = DEFAULT_BUSINESS }: { initialBusiness?: SampleBusiness }) {
  const root = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const charge = useRef<HTMLButtonElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [pay, setPay] = useState(0);
  const [total, setTotal] = useState(0);
  const [miss, setMiss] = useState(0); // bumps to replay the shake
  const [biz, setBiz] = useState(initialBusiness);
  const tween = useRef<gsap.core.Tween | null>(null);
  const { items: SAMPLE_ITEMS, total: SAMPLE_TOTAL } = SAMPLE_SETS[biz];

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-device]', { y: 90, scale: 0.94, ease: 'none', scrollTrigger: { trigger: '[data-device]', start: 'top 95%', end: 'top 45%', scrub: 0.6 } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const search = (value = code) => {
    if (value !== SAMPLE_CODE) { setStatus('notfound'); setMiss(m => m + 1); return; }
    setStatus('found');
    if (reducedMotion()) setTotal(SAMPLE_TOTAL);
    else { const o = { v: 0 }; tween.current = gsap.to(o, { v: SAMPLE_TOTAL, duration: 0.9, ease: 'power3.out', onUpdate: () => setTotal(o.v) }); }
    requestAnimationFrame(() => charge.current?.focus()); // keyboard flow: Enter searches, Enter again charges
  };
  const cobrar = () => { setStatus('paid'); requestAnimationFrame(() => again.current?.focus()); };
  const reset = (focus = true) => {
    tween.current?.kill();
    setStatus('idle'); setCode(''); setTotal(0); setPay(0);
    if (focus) requestAnimationFrame(() => input.current?.focus());
  };
  // A new business never inherits the other one's sale. If a sale was on screen, its own sale replaces it at once,
  // so the choice visibly changes the register; otherwise the demo waits for the code as usual.
  const pick = (b: SampleBusiness) => {
    const showing = status === 'found' || status === 'paid';
    setBiz(b);
    if (!showing) return reset(false);
    tween.current?.kill();
    setPay(0); setCode(SAMPLE_CODE); setStatus('found'); setTotal(SAMPLE_SETS[b].total);
  };
  const loaded = status === 'found' || status === 'paid';

  return (
    <section ref={root} id="pruebalo" data-brand="vendra" data-nav-label="Pruébalo" data-nav-field="light" aria-labelledby="try-t" className="overflow-hidden bg-nube text-noche">
      <div className="gutter mx-auto max-w-[1440px] py-28 lg:py-36">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 id="try-t" className="font-grotesk text-[clamp(2.6rem,5.2vw,5.4rem)] font-semibold leading-[.95] tracking-[-.04em] [text-wrap:balance]">Cobra una venta aquí mismo.</h2>
          </div>
          <p className="max-w-md text-lg leading-snug text-noche/75 [text-wrap:pretty] lg:col-span-5">
            Esta es la pantalla de la caja. Escribe el código <strong className="font-code font-semibold text-noche">{SAMPLE_CODE}</strong>, elige cómo paga el cliente y cobra. Con el teclado, como en el mostrador.
          </p>
        </div>

        <fieldset className="mx-auto mt-12 max-w-[1040px]">
          <legend className="mb-3 font-grotesk text-xl font-semibold tracking-[-.02em]">¿Qué vendes?</legend>
          <div className="flex flex-wrap gap-2.5">
            {SAMPLE_BUSINESSES.map(b => (
              <label key={b} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-noche/20 px-4 py-2 font-medium transition-colors hover:border-noche/50 has-checked:border-noche has-checked:bg-noche has-checked:text-hueso has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cielo motion-reduce:transition-none">
                <input type="radio" name="try-biz" value={b} checked={biz === b} onChange={() => pick(b)} className="size-4 shrink-0 accent-voltaje focus-visible:outline-none!" />
                {b}
              </label>
            ))}
          </div>
        </fieldset>

        <div data-device className="relative mx-auto mt-8 max-w-[1040px]">
          <div aria-hidden="true" className="absolute -bottom-6 -left-4 z-10 hidden rounded-full bg-noche p-3 shadow-xl sm:block lg:-left-16">
            <Vendi expresion={MOOD[status]} tamano={88} decorative />
          </div>

          <div className="rounded-[28px] bg-[#05080F] p-2.5 shadow-[0_60px_120px_-50px_rgba(10,20,40,.6)] sm:p-3.5">
            <div className="overflow-hidden rounded-[18px] bg-surf-400 text-hueso">
              <div className="flex items-center justify-between gap-4 border-b border-borde bg-superficie px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <VendraLogo size={22} />
                  <span className="rounded bg-voltaje px-1.5 py-0.5 font-code text-[10px] font-bold text-noche">POS</span>
                  <span className="text-sm font-semibold">Caja 1</span>
                </div>
                <span className="font-code text-[11px] text-muted max-sm:hidden">Simulación con datos de ejemplo</span>
              </div>

              <div className="grid gap-px bg-borde md:grid-cols-[1.4fr_1fr]">
                <div className="flex min-w-0 flex-col gap-5 bg-surf-400 p-6 sm:p-7">
                  <form onSubmit={e => { e.preventDefault(); if (status !== 'paid') search(); }} className="flex flex-col gap-2">
                    <label htmlFor="try-code" className="text-[11px] tracking-[.06em] text-muted">CÓDIGO DE LA VENTA</label>
                    <div key={miss} className={`flex gap-2.5 ${status === 'notfound' ? s.shake : ''}`}>
                      <input
                        ref={input} id="try-code" value={code} inputMode="numeric" autoComplete="off" maxLength={4} placeholder="····"
                        disabled={status === 'paid'}
                        onChange={e => { setCode(e.target.value.replace(/\D/g, '')); if (status === 'notfound') setStatus('idle'); }}
                        aria-describedby="try-hint"
                        className={`h-14 min-w-0 flex-1 rounded-lg border bg-surf-200 text-center font-code text-2xl tracking-[.5em] outline-none transition-colors placeholder:text-white/20 focus:border-cielo disabled:opacity-60 ${status === 'notfound' ? 'border-error' : 'border-white/10'}`}
                      />
                      <button type="submit" disabled={status === 'paid'} className="rounded-lg bg-voltaje px-5 font-semibold text-noche transition-[transform,background-color] hover:bg-voltaje-hover active:scale-95 disabled:opacity-60">Buscar</button>
                    </div>
                    <p id="try-hint" className="text-sm text-muted">
                      {status === 'notfound' ? <span className="text-error">{NOT_FOUND}</span> : (
                        <>¿No tienes un código? <button type="button" onClick={() => { setCode(SAMPLE_CODE); search(SAMPLE_CODE); }} disabled={loaded} className="font-semibold text-voltaje underline-offset-4 hover:underline disabled:text-muted disabled:no-underline">Usar {SAMPLE_CODE}</button></>
                      )}
                    </p>
                  </form>

                  <div className="min-h-[188px] overflow-hidden rounded-[10px] border border-borde text-sm">
                    {loaded ? SAMPLE_ITEMS.map((t, i) => (
                      <div key={t.name} className={`${s.line} flex justify-between gap-3 border-b border-borde px-4 py-3 last:border-b-0`} style={{ animationDelay: `${i * 90}ms` }}>
                        <span className="truncate">{t.name}</span>
                        <span className="flex gap-5 font-code tabular-nums"><span className="text-muted">×1</span><span>{cop(t.price)}</span></span>
                      </div>
                    )) : <p className="grid h-[188px] place-items-center px-6 text-center text-muted">Los productos de la venta aparecen aquí.</p>}
                  </div>
                </div>

                <div className="flex min-w-0 flex-col gap-5 bg-surf-400 p-6 sm:p-7">
                  {status === 'paid' ? (
                    <div className={`${s.pop} flex flex-1 flex-col items-center justify-center gap-3 text-center`}>
                      <span className="font-grotesk text-4xl font-semibold text-voltaje">¡Cobrado!</span>
                      <span className="text-muted">{SAMPLE_PAYS[pay]} · {cop(SAMPLE_TOTAL)}</span>
                      <button ref={again} type="button" onClick={() => reset()} className="mt-4 rounded-lg border border-white/15 px-5 py-3 font-semibold transition-colors hover:bg-white/5">Nueva venta</button>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl border border-borde bg-superficie p-5 text-center">
                        <span className="text-[11px] tracking-[.06em] text-muted">TOTAL A COBRAR</span>
                        <div className="font-code text-[clamp(28px,3vw,40px)] font-bold tabular-nums text-voltaje">{cop(total)}</div>
                      </div>
                      <fieldset disabled={!loaded} className="flex flex-col gap-2 disabled:opacity-50">
                        <legend className="mb-2 text-[11px] tracking-[.06em] text-muted">FORMA DE PAGO</legend>
                        <div className="flex gap-2 text-sm">
                          {SAMPLE_PAYS.map((p, i) => (
                            <button key={p} type="button" aria-pressed={pay === i} onClick={() => setPay(i)}
                              className={`flex-1 rounded-lg border px-1.5 py-3 text-center transition-colors ${pay === i ? 'border-voltaje/60 bg-voltaje/12 text-voltaje-hover' : 'border-white/10 text-niebla hover:border-white/25'}`}>{p}</button>
                          ))}
                        </div>
                      </fieldset>
                      <button ref={charge} type="button" disabled={!loaded} onClick={cobrar}
                        className="mt-auto h-12 rounded-lg bg-voltaje font-semibold text-noche transition-[transform,background-color] hover:bg-voltaje-hover active:scale-[.98] disabled:opacity-40">
                        Cobrar {loaded ? cop(SAMPLE_TOTAL) : ''}
                      </button>
                    </>
                  )}
                  <p role="status" className="sr-only">{statusText(status, SAMPLE_ITEMS.length, SAMPLE_TOTAL)}</p>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 text-center font-code text-xs text-noche/60 sm:hidden">Simulación con datos de ejemplo</p>
          <div aria-hidden="true" className="mx-auto h-16 w-28 bg-[#c9d4e3] max-sm:hidden" />
          <div aria-hidden="true" className="mx-auto h-3 w-64 rounded-full bg-[#aab8cc] max-sm:hidden" />
        </div>
      </div>
    </section>
  );
}
