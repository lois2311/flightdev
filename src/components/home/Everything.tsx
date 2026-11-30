'use client';

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Boxes, Calculator, FileCheck2, HeartHandshake, Printer, Store, UserCog, WifiOff, type LucideIcon } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VENDRA } from '@/content/products';
import s from './ui.module.css';

gsap.registerPlugin(ScrollTrigger);

// The rest of the operation, from the verified feature list (the selling flow and payments have their own scenes).
const ICONS: Record<string, LucideIcon> = {
  'Sigue vendiendo sin internet': WifiOff,
  'Cierre y arqueo': Calculator,
  'Factura electrónica': FileCheck2,
  'Cada rol ve lo suyo': UserCog,
  'Varios puntos de venta': Store,
  'Impresión térmica y PDF': Printer,
  'Inventario por punto': Boxes,
  'Acompañamiento personal': HeartHandshake,
};
const ITEMS = Object.keys(ICONS).map(title => ({ ...VENDRA.features.find(f => f.title === title)!, Icon: ICONS[title] }));
// Deterministic scatter so server and client agree and every refresh deals the same pile.
const spread = (i: number, k: number) => (((i * k) % 9) - 4) / 4;

/** Scene 4: everything else. Feature chips land from a pile into place; each one opens its detail. */
export default function Everything() {
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const item = ITEMS[active];

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-chip]', {
          x: i => spread(i, 5) * 220, y: i => spread(i, 7) * 160 + 120, rotation: i => spread(i, 4) * 28, scale: 0.7, autoAlpha: 0,
          ease: 'power2.out', stagger: 0.04,
          scrollTrigger: { trigger: '[data-chips]', start: 'top 90%', end: 'top 40%', scrub: 0.7 },
        });
        gsap.from('[data-panel]', { y: 80, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '[data-panel]', start: 'top 95%', end: 'top 60%', scrub: 0.6 } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + ITEMS.length) % ITEMS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section ref={root} data-brand="vendra" data-nav-label="Todo lo demás" data-nav-field="dark" aria-labelledby="ev-t" className="overflow-hidden bg-noche text-hueso">
      <div className="gutter mx-auto grid max-w-[1440px] gap-14 py-28 lg:grid-cols-12 lg:py-36">
        <div className="lg:col-span-6">
          <p className="font-code text-xs uppercase tracking-[.14em] text-voltaje">Todo lo demás</p>
          <h2 id="ev-t" className="mt-4 font-grotesk text-[clamp(2.6rem,5.2vw,5.4rem)] font-semibold leading-[.95] tracking-[-.04em] [text-wrap:balance]">
            Y lo que pasa antes y después de cobrar.
          </h2>
          <div data-chips role="tablist" aria-label="Funciones de Vendra" onKeyDown={onKey} className="mt-12 flex flex-wrap gap-3">
            {ITEMS.map(({ title, Icon }, i) => (
              <button
                key={title} ref={el => { tabs.current[i] = el; }} data-chip type="button" role="tab" id={`ev-tab-${i}`}
                aria-selected={active === i} aria-controls="ev-panel" tabIndex={active === i ? 0 : -1} onClick={() => setActive(i)}
                className={`flex items-center gap-2.5 rounded-full border px-5 py-3 font-grotesk text-lg font-medium transition-colors ${active === i ? 'border-voltaje bg-voltaje text-noche' : 'border-white/15 hover:border-white/40'}`}
              >
                <Icon size={20} aria-hidden="true" />{title}
              </button>
            ))}
          </div>
        </div>

        <div data-panel id="ev-panel" role="tabpanel" aria-labelledby={`ev-tab-${active}`} className="self-end rounded-[28px] border border-white/10 bg-superficie p-8 sm:p-10 lg:col-span-6">
          <div key={active} className={`${s.pop} flex min-h-[300px] flex-col`}>
            <div className="flex items-start justify-between gap-6">
              <span className="grid size-20 place-items-center rounded-2xl bg-voltaje text-noche"><item.Icon size={40} aria-hidden="true" /></span>
              <span className="font-code text-sm text-muted tabular-nums">{String(active + 1).padStart(2, '0')} / {String(ITEMS.length).padStart(2, '0')}</span>
            </div>
            <h3 className="mt-auto pt-12 font-grotesk text-[clamp(2rem,3.2vw,3rem)] font-semibold leading-none tracking-[-.03em]">{item.title}</h3>
            <p className="mt-4 max-w-md text-lg leading-snug text-hueso/75 [text-wrap:pretty]">{item.text}</p>
            {item.optional && <span className="mt-5 w-fit rounded-full border border-white/15 px-3 py-1 font-code text-xs text-muted">Se activa por empresa</span>}
          </div>
        </div>
      </div>
    </section>
  );
}
