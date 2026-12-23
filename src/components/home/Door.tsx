'use client';

import { useLayoutEffect, useRef, useState, ViewTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import MorphMark, { morphMark } from '@/components/site/MorphMark';
import Vendi from '@/components/vendra/Vendi';
import VendraLogo from '@/components/vendra/VendraLogo';
import { CodeCard } from './cards';
import { VENDRA } from '@/content/products';
import fleetPanel from '@/content/media/fleettrack-command-center.webp';
import s from './door.module.css';

const clamp = (v: number) => Math.min(94, Math.max(6, v));

/**
 * The home's first screen: two worlds on one stage. FlightDev (night) is the base layer, Vendra (Voltaje) is clipped
 * on top at --p. The divider follows the cursor on desktop and is dragged on touch; leaning into a side reveals more
 * of it. Each layer keeps its copy in its own half, so both are readable at rest.
 */
export default function Door() {
  const stage = useRef<HTMLDivElement>(null), knob = useRef<HTMLDivElement>(null), mark = useRef<SVGSVGElement | null>(null);
  const [lean, setLean] = useState<'vendra' | 'flightdev' | null>(null);
  const [touched, setTouched] = useState(false);

  useLayoutEffect(() => {
    const el = stage.current!, k = knob.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = matchMedia('(min-width: 1024px)');
    const p = { v: 50 };
    let side: 'vendra' | 'flightdev' = 'vendra';
    const apply = () => {
      el.style.setProperty('--p', String(p.v));
      k.setAttribute('aria-valuenow', String(Math.round(p.v)));
      const next = p.v >= 50 ? 'vendra' : 'flightdev';
      if (next !== side && mark.current) { side = next; morphMark(mark.current, next, { duration: reduce ? 0 : 0.5 }); }
      setLean(p.v > 64 ? 'vendra' : p.v < 36 ? 'flightdev' : null);
    };
    const to = gsap.quickTo(p, 'v', { duration: reduce ? 0 : 0.7, ease: 'power3.out', onUpdate: apply });
    const go = (v: number) => to(clamp(v));
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return desktop.matches ? ((e.clientX - r.left) / r.width) * 100 : ((e.clientY - r.top) / r.height) * 100;
    };

    // Desktop: the divider follows the cursor and settles back in the middle on leave.
    const onMove = (e: PointerEvent) => { if (desktop.matches && e.pointerType === 'mouse') { setTouched(true); go(at(e)); } };
    const onLeave = (e: PointerEvent) => { if (desktop.matches && e.pointerType === 'mouse') go(50); };
    // Touch and pen: drag the knob, or tap a half to lean into it.
    let dragging = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      setTouched(true);
      if (k.contains(e.target as Node)) { dragging = true; k.setPointerCapture(e.pointerId); }
      else if (!(e.target as Element).closest('a')) go(at(e) < p.v ? 82 : 18);
    };
    const onDrag = (e: PointerEvent) => { if (dragging) go(at(e)); };
    const onUp = () => { dragging = false; };
    const onKey = (e: KeyboardEvent) => {
      const step = { ArrowLeft: -6, ArrowUp: -6, ArrowRight: 6, ArrowDown: 6, Home: -100, End: 100 }[e.key];
      if (step === undefined) return;
      e.preventDefault(); setTouched(true); go(p.v + step);
    };
    // Tabbing into a hidden side opens it.
    const onFocus = (e: FocusEvent) => {
      const layer = (e.target as Element).closest<HTMLElement>('[data-layer]')?.dataset.layer;
      if (layer) go(layer === 'vendra' ? 82 : 18);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointerdown', onDown);
    k.addEventListener('pointermove', onDrag);
    k.addEventListener('pointerup', onUp);
    k.addEventListener('keydown', onKey);
    el.addEventListener('focusin', onFocus);
    apply();
    // A short sway tells the visitor the divider moves.
    const intro = reduce ? null : gsap.timeline({ delay: 0.9, onUpdate: apply })
      .to(p, { v: 60, duration: 0.6, ease: 'power2.inOut' })
      .to(p, { v: 42, duration: 0.7, ease: 'power2.inOut' })
      .to(p, { v: 50, duration: 0.6, ease: 'power2.inOut' });

    return () => {
      intro?.kill(); gsap.killTweensOf(p);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointerdown', onDown);
      k.removeEventListener('pointermove', onDrag);
      k.removeEventListener('pointerup', onUp);
      k.removeEventListener('keydown', onKey);
      el.removeEventListener('focusin', onFocus);
    };
  }, []);

  return (
    <section data-brand="flightdev" data-nav-label="FlightDev" data-nav-field="light" aria-labelledby="door-t" className="relative">
      <h1 id="door-t" className="sr-only">FlightDev: Vendra POS para comercios y software para empresas en Colombia</h1>
      <div ref={stage} style={{ '--p': 50 } as React.CSSProperties} className="relative h-svh min-h-[680px] select-none overflow-hidden lg:min-h-[720px]">

        {/* FlightDev: base layer. Copy in the right (desktop) / bottom (mobile) half; its work shows on the other side. */}
        <div data-layer="flightdev" className="absolute inset-0 grid bg-noche text-hueso max-lg:grid-rows-2 lg:grid-cols-2">
          <div aria-hidden="true" className="relative overflow-hidden">
            <figure className={`absolute m-0 w-[min(92%,640px)] transition-transform duration-700 max-lg:bottom-6 max-lg:right-[4%] max-lg:w-[78%] lg:left-[6%] lg:top-1/2 lg:-translate-y-1/2 ${lean === 'flightdev' ? 'lg:-rotate-1 lg:scale-105' : 'lg:-rotate-3'}`}>
              <Image src={fleetPanel} alt="" sizes="(min-width: 1024px) 640px, 80vw" priority className="h-auto w-full rounded-2xl ring-1 ring-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)]" />
              <figcaption className="mt-3 font-code text-[11px] uppercase tracking-[.12em] text-hueso/50 max-lg:hidden">FleetTrack Pro, en producción</figcaption>
            </figure>
          </div>
          <div className="gutter flex flex-col justify-end pb-20 lg:justify-center lg:pb-0 lg:pl-[8%]">
            <span className="flex items-center gap-2.5 font-grotesk text-2xl font-semibold tracking-[-.03em]"><MorphMark brand="flightdev" size={28} /> flightdev</span>
            <h2 className="mt-6 max-w-[13ch] font-grotesk text-[clamp(2rem,4.4vw,4.6rem)] font-semibold leading-[.95] tracking-[-.04em] [text-wrap:balance]">Software que tu empresa usa todos los días.</h2>
            <p className="mt-5 max-w-md leading-snug text-hueso/75 max-lg:hidden lg:text-lg">Estudio de software en Manizales. Creamos productos propios y desarrollamos software y automatizaciones para empresas en Colombia.</p>
            <a href="#empresa" className="mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-xl bg-cielo px-5 font-semibold text-white transition-colors hover:bg-[#1f7bf0]">
              Conocer FlightDev <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Vendra: clipped top layer. Copy in the left / top half; Vendi waits on the other side. */}
        <div data-layer="vendra" className={`${s.vendra} absolute inset-0 grid bg-voltaje text-noche max-lg:grid-rows-2 lg:grid-cols-2`}>
          <div className="gutter flex flex-col justify-end pb-6 pt-24 lg:justify-center lg:pb-0 lg:pr-[6%]">
            {/* Named like Vendra's hero: on "Entrar a Vendra POS" the plate and the line travel into the product page (v4, View Transitions). */}
            <ViewTransition name="vendra-logo" share="morph" default="none">
              <span className="inline-flex w-fit rounded-xl bg-noche px-4 py-3"><VendraLogo variant="pos" theme="dark" size={24} /></span>
            </ViewTransition>
            <ViewTransition name="vendra-headline" share="morph" default="none">
              <h2 className="mt-6 max-w-[12ch] font-grotesk text-[clamp(2rem,4.4vw,4.6rem)] font-semibold leading-[.95] tracking-[-.04em] [text-wrap:balance]">Vende en el piso. Cobra en la caja.</h2>
            </ViewTransition>
            <p className="mt-5 max-w-md leading-snug text-noche/75 max-lg:hidden lg:text-lg">Punto de venta con factura electrónica DIAN. Más de 5.000 facturas emitidas con Vendra en un solo mes.</p>
            <Link href={VENDRA.path} data-track="product_cta_click" data-track-label="door-vendra" data-product={VENDRA.slug} className="mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-xl bg-noche px-5 font-semibold text-voltaje transition-colors hover:bg-vuelo">
              Entrar a Vendra POS <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div aria-hidden="true" className="relative overflow-hidden">
            {/* Placed toward the divider's resting side so Vendi shows first as you lean in. */}
            <CodeCard className={`absolute left-[40%] top-[14%] w-[250px] transition-transform duration-700 max-lg:hidden ${lean === 'vendra' ? 'rotate-0' : 'rotate-3'}`} />
            <div className="absolute left-1/2 top-4 w-[40%] -translate-x-1/2 lg:top-auto lg:bottom-[9%] lg:left-[8%] lg:w-[min(40%,280px)] lg:translate-x-0">
              <Vendi cuerpo expresion={lean === 'vendra' ? 'celebra' : lean === 'flightdev' ? 'atencion' : 'listo'} pose={lean === 'vendra' ? 'celebra' : 'saluda'} decorative style={{ width: '100%', height: 'auto' }} />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className={`${s.handle} pointer-events-none absolute inset-0 z-10 grid place-items-center`}>
          <span className="absolute bg-white/90 shadow-[0_0_24px_rgba(0,0,0,.25)] max-lg:inset-x-0 max-lg:top-1/2 max-lg:h-0.5 lg:inset-y-0 lg:left-1/2 lg:w-0.5" />
          <div ref={knob} role="slider" tabIndex={0} aria-label="Elegir entre Vendra POS y FlightDev" aria-valuemin={0} aria-valuemax={100} aria-valuenow={50}
            aria-valuetext="Mueve a la izquierda para ver FlightDev y a la derecha para ver Vendra"
            className="pointer-events-auto relative grid size-16 cursor-grab touch-none place-items-center rounded-full bg-white shadow-[0_12px_30px_-8px_rgba(0,0,0,.45)] outline-offset-4 active:cursor-grabbing">
            <span ref={el => { mark.current = el?.querySelector('svg') ?? null; }} className="contents"><MorphMark brand="vendra" size={30} /></span>
          </div>
        </div>

        <p aria-hidden="true" className={`pointer-events-none absolute bottom-6 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-4 py-2 font-code text-[11px] uppercase tracking-[.12em] text-noche shadow transition-opacity duration-500 ${touched ? 'opacity-0' : s.hint}`}>
          <span className="max-lg:hidden">Mueve el cursor para elegir</span><span className="lg:hidden">Desliza el círculo o toca un lado</span>
        </p>
      </div>
    </section>
  );
}
