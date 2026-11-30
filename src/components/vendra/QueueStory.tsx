'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { Check, Clock } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Vendi, { type Expresion, type PoseName } from '@/components/vendra/Vendi';
import MorphMark from '@/components/site/MorphMark';
import { VENDRA } from '@/content/products';

gsap.registerPlugin(ScrollTrigger);

// Five beats: Vendi alone at the counter, the rush, the jam, Vendra splits selling from charging, who it is for.
const BEATS = 5;
const MOOD: Expresion[] = ['listo', 'atencion', 'error', 'celebra', 'celebra'];
const POSE: PoseName[] = ['saluda', 'parado', 'parado', 'senala', 'celebra'];
const SIGN = ['Ferretería', 'Minimercado', 'Restaurante', 'Distribuidora', 'Tu negocio'];

// Stage geometry, in % of the stage. Customers are CW wide; slots run from the counter to the door.
const CW = 8;
const SLOTS = [41, 50.5, 60, 69.5, 79, 88.5];
const COLORS = ['#1C63C4', '#D98A14', '#7A5CE0', '#0A1428', '#D9503C', '#4C7318'];
const CODES = ['4821', '1907', '3356', '7710', '2648'];
const CAJA = 30; // where a paying customer walks to
const IMPATIENT = new Set([1, 3, 4]);
// Back-wall stock: [height %, colour class], two shelves.
const STOCK = [[70, 'bg-voltaje/70'], [55, 'bg-noche/15'], [85, 'bg-enlace/30'], [60, 'bg-warn/50'], [75, 'bg-noche/15'], [50, 'bg-voltaje/70'], [80, 'bg-error/40'], [65, 'bg-enlace/30'], [55, 'bg-noche/15']] as const;

function Customer({ i }: { i: number }) {
  return (
    <div data-customer className="absolute bottom-[8%] z-20" style={{ left: `${SLOTS[i]}%`, width: `${CW}%` }}>
      {i < CODES.length && (
        <span data-chip className="invisible absolute -top-[2.2em] left-1/2 -translate-x-1/2 rounded-md bg-noche px-[.5em] py-[.2em] font-code text-voltaje opacity-0">{CODES[i]}</span>
      )}
      {IMPATIENT.has(i) && (
        <span data-clock className="invisible absolute -top-[2.4em] left-1/2 grid size-[2em] -translate-x-1/2 place-items-center rounded-full bg-warn text-noche opacity-0"><Clock className="size-[60%]" /></span>
      )}
      {i === 5 && (
        <span data-left className="invisible absolute -top-[2.3em] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-error px-[.5em] py-[.2em] font-semibold text-noche opacity-0">Se fue sin comprar</span>
      )}
      <svg viewBox="0 0 40 100" className="block w-full">
        <circle cx="20" cy="13" r="11" fill={COLORS[i]} />
        <path d="M4 100 V44 Q4 28 20 28 Q36 28 36 44 V100 Z" fill={COLORS[i]} />
      </svg>
    </div>
  );
}

/** Who Vendra is for, told as a rush hour: pinned stage (CSS sticky) driven by the captions scrolling past. */
export default function QueueStory() {
  const root = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const customers = q('[data-customer]'), sign = q('[data-sign]'), screen = q('[data-screen]');
      const swap = (els: Element[], i: number, at: number) => tl
        .to(els[i - 1], { autoAlpha: 0, y: -10, duration: 0.2 }, at)
        .fromTo(els[i], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.2 }, at + 0.1);
      const walk = (from: number, to: number) => ((to - from) / CW) * 100; // stage % to xPercent of a customer

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
      // 1. Rush: customers walk in from the door, one after another.
      tl.from(customers, { xPercent: i => 500 + i * 40, autoAlpha: 0, duration: 0.45, stagger: 0.1 }, 0.6);
      swap(sign, 1, 0.8); swap(screen, 1, 1.2);
      // 2. Jam: Vendi runs between floor and till, customers get impatient, the last one leaves.
      tl.fromTo('[data-bubble]', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.2, ease: 'back.out(2)' }, 1.6)
        .to('[data-vendi]', { keyframes: { rotation: [-5, 5, -5, 5, -4, 0] }, duration: 0.7, ease: 'none' }, 1.6)
        .to(q('[data-clock]'), { autoAlpha: 1, y: -4, duration: 0.2, stagger: 0.1, ease: 'back.out(2)' }, 1.8)
        .to(q('[data-left]'), { autoAlpha: 1, duration: 0.15 }, 2)
        .to(customers[5], { xPercent: 450, autoAlpha: 0, duration: 0.35, ease: 'power1.in' }, 2.15);
      swap(sign, 2, 1.8);
      // 3. Vendra: codes appear, the till charges, Vendi hops over the counter to sell on the floor.
      tl.to(['[data-bubble]', ...q('[data-clock]')], { autoAlpha: 0, duration: 0.15 }, 2.55)
        .to('[data-mark]', { autoAlpha: 1, duration: 0.2 }, 2.6)
        .to(q('[data-chip]'), { autoAlpha: 1, y: -4, duration: 0.2, stagger: 0.06, ease: 'back.out(2)' }, 2.65)
        .to(customers.slice(0, 3), { xPercent: i => walk(SLOTS[i], CAJA), autoAlpha: 0, duration: 0.4, stagger: 0.12, ease: 'power1.inOut' }, 2.85)
        .to('[data-vendi]', { xPercent: 100, keyframes: { yPercent: [0, -45, 32] }, scale: 0.85, duration: 0.45, ease: 'power1.inOut' }, 3.05);
      swap(screen, 2, 2.6); swap(sign, 3, 2.8);
      // 4. Who it is for.
      swap(sign, 4, 3.7);
      tl.set({}, {}, BEATS);

      gsap.matchMedia().add(
        { any: '(min-width: 0px)', desktop: '(min-width: 1024px)', reduce: '(prefers-reduced-motion: reduce)' }, // `any` so the callback always runs
        c => {
          const { desktop, reduce } = c.conditions as { desktop: boolean; reduce: boolean };
          // The captions scroll past the stage; on mobile the readable band sits below the sticky stage.
          const line = desktop ? 'center' : '70%';
          ScrollTrigger.create({
            trigger: q('[data-beats]')[0], start: `top ${line}`, end: `bottom ${line}`,
            onUpdate: self => {
              const b = Math.min(BEATS - 1, Math.floor(self.progress * BEATS));
              setBeat(b);
              if (reduce) tl.progress((b + 0.5) / BEATS); // state changes, no travel
              else gsap.to(tl, { progress: self.progress, duration: 0.5, ease: 'power1.out', overwrite: true });
            },
          });
        },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="grid lg:grid-cols-12 lg:gap-12">
      <div className="sticky top-0 z-10 -mx-[clamp(20px,5vw,64px)] bg-nube px-[clamp(20px,5vw,64px)] pb-4 pt-[84px] lg:static lg:pt-0 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:items-center">
          <div aria-hidden="true" className="@container relative aspect-[16/11] w-full overflow-hidden rounded-3xl bg-white text-[clamp(9px,1.7cqw,15px)] ring-1 ring-noche/5">
            {/* Shop sign: the same rush, whatever the business. */}
            <div className="absolute left-[4%] top-[5%] rounded-xl bg-noche px-[1em] py-[.55em] font-grotesk text-[2em] font-semibold leading-none tracking-[-.02em] text-hueso">
              <span className="invisible block">Distribuidora</span>
              {SIGN.map((s, i) => <span key={s} data-sign className={`absolute inset-0 grid place-items-center ${i ? 'invisible opacity-0' : ''}`}>{s}</span>)}
            </div>
            {[22, 40].map(top => (
              <div key={top} className="absolute left-[46%] right-[4%] flex h-[13%] items-end gap-[3%] border-b-[.4em] border-noche/10 px-[2%]" style={{ top: `${top}%` }}>
                {STOCK.map(([h, c], i) => <span key={i} className={`flex-1 rounded-t-[.3em] ${c}`} style={{ height: `${top === 22 ? h : 130 - h}%` }} />)}
              </div>
            ))}
            <span className="absolute right-[4%] top-[7%] font-code uppercase tracking-[.14em] text-noche/50">{beat < 3 ? 'Sin Vendra' : 'Con Vendra'}</span>

            {/* Vendi starts behind the counter; legs hidden by it. */}
            <div data-vendi className="absolute bottom-[21%] left-[7%] z-0 w-[30%] origin-bottom">
              <Vendi cuerpo expresion={MOOD[beat]} pose={POSE[beat]} animacion={beat === 0 ? 'saludo' : null} decorative style={{ width: '100%', height: 'auto' }} />
              <span data-bubble className="invisible absolute -right-[22%] -top-[16%] whitespace-nowrap rounded-2xl rounded-bl-sm bg-noche px-[.8em] py-[.5em] font-semibold text-hueso opacity-0">¿Vendo o cobro?</span>
            </div>

            <div className="absolute bottom-[8%] left-[2%] z-10 h-[28%] w-[35%] rounded-t-2xl bg-noche">
              <span data-mark className="invisible absolute inset-0 grid place-items-center opacity-0"><MorphMark brand="vendra" size={36} /></span>
            </div>
            {/* The till screen on the counter. */}
            <div className="absolute bottom-[36%] left-[26%] z-10 h-[15%] w-[12%] rounded-lg bg-surf-200 p-[.5em] text-hueso ring-[.3em] ring-noche">
              <span className="block font-code text-[.8em] uppercase tracking-[.1em] text-hueso/60">Caja</span>
              <span className="relative mt-[.2em] block font-semibold leading-tight">
                <span data-screen className="absolute inset-x-0">Lista</span>
                <span data-screen className="invisible absolute inset-x-0 text-warn opacity-0">Sin cajero</span>
                <span data-screen className="invisible absolute inset-x-0 flex items-center gap-[.3em] text-voltaje opacity-0"><Check className="size-[1.1em]" />4821</span>
              </span>
            </div>

            {SLOTS.map((_, i) => <Customer key={i} i={i} />)}
            <div className="absolute inset-x-0 bottom-0 h-[8%] border-t border-noche/10 bg-nube" />
          </div>
        </div>
      </div>

      <div data-beats className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
        <Beat time="Para quién es Vendra">
          <h2 id="para-quien" className="h2">Para negocios con fila en la caja.</h2>
          <p className="m-0 mt-6 max-w-[44ch] text-lg leading-snug text-current/75">
            Conoce a Vendi. Atiende un negocio con movimiento, como el tuyo, y todavía vende y cobra solo.
          </p>
        </Beat>
        <Beat time="12:30, hora pico">
          <Big>Entra un cliente. Luego otro. A los cinco minutos hay seis esperando.</Big>
        </Beat>
        <Beat time="12:41">
          <Big>Vendi busca el producto, corre a la caja, cobra y vuelve. La fila no avanza y alguien se va sin comprar.</Big>
        </Beat>
        <Beat time="Con Vendra">
          <Big>Vendi se queda con el cliente y arma el pedido. Cada cliente lleva un código de 4 dígitos y la caja lo cobra en segundos.</Big>
        </Beat>
        <Beat time="¿Te suena? Pasa en">
          <ul className="m-0 list-none border-t border-current/15 p-0">
            {VENDRA.segments.map(s => (
              <li key={s} className="border-b border-current/15 py-4 font-grotesk text-[clamp(1.5rem,2.6vw,2.4rem)] font-semibold leading-tight tracking-[-.025em]">{s}</li>
            ))}
          </ul>
        </Beat>
      </div>
    </div>
  );
}

function Beat({ time, children }: { time: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[70svh] flex-col justify-center py-12 lg:min-h-[100svh]">
      <span className="eyebrow mb-5">{time}</span>
      {children}
    </div>
  );
}

function Big({ children }: { children: React.ReactNode }) {
  return <p className="m-0 max-w-[22ch] font-grotesk text-[clamp(1.7rem,3vw,2.9rem)] font-semibold leading-[1.05] tracking-[-.03em] [text-wrap:balance]">{children}</p>;
}
