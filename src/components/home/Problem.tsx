'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { Calculator, Users, WifiOff } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Vendi, { type Expresion } from '@/components/vendra/Vendi';

gsap.registerPlugin(ScrollTrigger);

// Illustrative rush-hour moments, one per Vendra answer: split selling/charging, offline queue, cash count.
const ALERTS = [
  { Icon: Users, tone: 'bg-warn/20 text-[#9A5B00]', title: 'Fila de 8 clientes', text: 'El vendedor tuvo que ir a la caja.' },
  { Icon: WifiOff, tone: 'bg-error/20 text-[#B23A26]', title: 'Se cayó el internet', text: 'La venta quedó a medias.' },
  { Icon: Calculator, tone: 'bg-error/20 text-[#B23A26]', title: 'Descuadre: −$40.000', text: 'Nadie sabe de qué venta salió.' },
];
const STEP = ['', 'sm:ml-[6%]', 'sm:ml-[12%]']; // the pile fans out where there is room
const MOOD: Expresion[] = ['listo', 'atencion', 'error', 'error'];

/** Scene 1: the problem. Alerts pile up on Vendi as the section scrolls in. */
export default function Problem() {
  const root = useRef<HTMLElement>(null);
  const [mood, setMood] = useState<Expresion>('error'); // final state is the static composition

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        setMood('listo');
        gsap.timeline({
          scrollTrigger: {
            trigger: '[data-stage]', start: 'top 85%', end: 'bottom 60%', scrub: 0.6,
            onUpdate: self => setMood(MOOD[Math.min(3, Math.floor(self.progress * 3.2))]),
          },
        })
          .from('[data-disc]', { scale: 0.7, autoAlpha: 0, duration: 0.6, ease: 'power2.out' })
          .from('[data-alert]', { y: -60, autoAlpha: 0, scale: 0.9, rotation: i => (i % 2 ? 6 : -6), stagger: 0.5, duration: 0.6, ease: 'back.out(1.6)' });
        return () => setMood('error');
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} data-brand="vendra" data-nav-label="Vendra POS" data-nav-field="light" aria-labelledby="pr-t" className="overflow-hidden bg-nube text-noche">
      <div className="gutter mx-auto grid max-w-[1440px] items-center gap-14 py-28 lg:grid-cols-12 lg:py-36">
        <div className="lg:col-span-6">
          <p className="font-code text-xs uppercase tracking-[.14em] text-[#4C7318]">Hora pico en el mostrador</p>
          <h2 id="pr-t" className="mt-4 font-grotesk text-[clamp(2.6rem,5.2vw,5.4rem)] font-semibold leading-[.95] tracking-[-.04em] [text-wrap:balance]">
            Si el que vende también cobra, la fila no avanza.
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-snug text-noche/75 [text-wrap:pretty]">
            El vendedor deja al cliente para ir a la caja, la red se cae en plena venta y al cierre la plata no cuadra. Vendra está hecho para esos tres momentos.
          </p>
        </div>

        <div data-stage className="relative mx-auto h-[460px] w-full max-w-[560px] sm:h-[520px] lg:col-span-6">
          <div data-disc className="absolute bottom-0 left-0 grid aspect-square w-[min(100%,400px)] place-items-end justify-center overflow-hidden rounded-full bg-noche sm:w-[440px]">
            <Vendi cuerpo expresion={mood} tamano={260} className="mb-4" />
          </div>
          <ul aria-label="Lo que pasa en hora pico" className="absolute right-0 top-0 flex w-[min(86%,320px)] flex-col gap-3">
            {ALERTS.map(({ Icon, tone, title, text }, i) => (
              <li key={title} data-alert className={`flex items-start gap-3 rounded-2xl bg-white/95 p-4 shadow-[0_24px_48px_-24px_rgba(10,20,40,.45)] ring-1 ring-noche/5 ${STEP[i]}`}>
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={20} aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="whitespace-nowrap font-semibold">{title}</span>
                    <span className="text-xs text-noche/50 max-sm:hidden">ahora</span>
                  </span>
                  <span className="block text-sm text-noche/70">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
