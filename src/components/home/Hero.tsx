'use client';

import { useLayoutEffect, useRef, ViewTransition } from 'react';
import QuickLead from '@/components/leads/QuickLead';
import { waLink } from '@/config';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import VendraLogo from '@/components/vendra/VendraLogo';
import Rombo from './Rombo';
import { CodeCard, OrderCard, PaidCard } from './cards';

gsap.registerPlugin(ScrollTrigger);

/** Scene 0: Vendra's field (Voltaje). The headline is the composition; the caja screens orbit it and converge on scroll. */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 1024px)' }, c => {
        const { motion, desktop } = c.conditions as { motion: boolean; desktop: boolean };
        if (!motion) { gsap.set('[data-enter]', { opacity: 1 }); return; }

        // Entrance: the screens arrive from below, each with its own tilt; the diamond assembles.
        // (CSS `rotate` keeps each card's resting tilt; GSAP only adds the travel on top through `transform`.)
        gsap.fromTo('[data-enter]',
          { opacity: 0, y: 90, rotation: (i: number) => (i % 2 ? 10 : -10) },
          { opacity: 1, y: 0, rotation: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12, delay: 0.15 });
        gsap.from('[data-rombo]', { scale: 0.4, duration: 1.4, ease: 'expo.out', delay: 0.1 });

        // Idle turn, paused while the hero is off screen.
        const spin = gsap.to('[data-spin]', { rotationY: '+=360', duration: 16, ease: 'none', repeat: -1 });
        ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onToggle: s => (s.isActive ? spin.play() : spin.pause()) });

        if (!desktop) return;
        // Scroll: the screens lag behind the page at their own depth and gather toward the centre, handing off to the journey.
        const hero = root.current!;
        const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } });
        gsap.utils.toArray<HTMLElement>('[data-float]').forEach(el => {
          const depth = Number(el.dataset.float);
          tl.to(el, {
            x: () => { const h = hero.getBoundingClientRect(), r = el.getBoundingClientRect(); return (h.left + h.width / 2 - (r.left + r.width / 2)) * 0.45; },
            y: 320 * depth, scale: 0.82, ease: 'none',
          }, 0);
        });
        tl.to('[data-rombo-float]', { y: 420, scale: 0.6, ease: 'none' }, 0);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} data-brand="vendra" data-nav-label="Vendra POS" data-nav-field="light" aria-labelledby="v4-hero-t" className="relative overflow-hidden bg-voltaje text-noche lg:min-h-[max(100svh,960px)]">
      <noscript><style>{'[data-enter]{opacity:1!important}'}</style></noscript>

      {/* Floating caja screens (desktop) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
        <div data-rombo-float className="absolute left-[34%] top-[8%] scale-[.85] origin-top"><div data-rombo><Rombo /></div></div>
        {/* Wrapper floats with scroll, card enters on load: two tweens never fight over one transform. */}
        <div data-float="1.2" className="absolute left-[4%] top-[6%] origin-top-left scale-[.85]"><OrderCard data-enter className="-rotate-6 opacity-0" /></div>
        <div data-float="0.7" className="absolute left-[54%] top-[12%] origin-top-left scale-[.85]"><CodeCard data-enter className="rotate-3 opacity-0" /></div>
        <div data-float="0.45" className="absolute right-[3%] top-[7%] origin-top-right scale-[.85]"><PaidCard data-enter className="-rotate-2 opacity-0" /></div>
      </div>

      <div className="gutter relative mx-auto flex max-w-[1440px] flex-col pb-14 pt-28 lg:min-h-[max(100svh,960px)] lg:justify-end lg:pb-16">
        <div className="mt-10 grid gap-10 lg:mt-0 lg:grid-cols-12 lg:gap-y-8">
          <div className="lg:col-span-12">
            {/* The logo never sits on Voltaje (its lime facet would vanish): it rides on a Noche plate. Vendra context: no "by flightdev". */}
            {/* Same names as the home door and the /productos panel: the plate and headline morph in on arrival. */}
            <ViewTransition name="vendra-logo" share="morph" default="none">
              <span className="inline-flex rounded-xl bg-noche px-4 py-3"><VendraLogo variant="pos" theme="dark" size={30} /></span>
            </ViewTransition>
            <ViewTransition name="vendra-headline" share="morph" default="none">
            <h1 id="v4-hero-t" className="mt-6 font-grotesk text-[clamp(3.1rem,12.4vw,10.5rem)] font-semibold leading-[.9] tracking-[-.045em] lg:text-[min(8.4vw,7.6rem)]">
              {/* The logo above says "Vendra" visually; this gives the H1 the brand name for search and screen readers. */}
              <span className="sr-only">Vendra POS: </span>
              <span className="lg:block lg:whitespace-nowrap">Vende en el piso. </span>
              <span className="lg:block lg:whitespace-nowrap">Cobra en la caja.</span>
            </h1>
            </ViewTransition>
          </div>
          <div className="max-w-md lg:col-span-5 lg:self-end">
            <p className="m-0 text-lg leading-snug [text-wrap:pretty]">
              Vendra es el punto de venta que separa vender de cobrar: el vendedor arma el pedido junto al cliente y la caja lo cobra con un código de 4 dígitos.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#viaje" data-track="product_cta_click" data-track-label="hero-ver-como-funciona" data-product="vendra"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-noche/25 px-5 font-semibold transition-colors hover:border-noche">
                Ver cómo funciona <ArrowDown size={16} aria-hidden="true" />
              </a>
              <a href="#planes" data-track="product_cta_click" data-track-label="hero-consultar-planes" data-product="vendra"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-noche/25 px-5 font-semibold transition-colors hover:border-noche">
                Planes y DIAN
              </a>
            </div>
          </div>
          {/* Toast pattern: the demo request starts here, with only what the API needs. The full form stays at #demo. */}
          <div className="relative z-20 flex flex-col gap-3 lg:col-span-5 lg:col-start-8">
            <QuickLead product="vendra" formName="vendra-hero" />
            <p className="m-0 text-sm">
              ¿Tienes 4 o más puntos de venta?{' '}
              <a href={waLink('Hola, tengo 4 o más puntos de venta y quiero hablar de Vendra POS.')} target="_blank" rel="noopener noreferrer"
                data-track="whatsapp_click" data-track-label="whatsapp-multipunto" data-product="vendra" className="inline-flex items-center gap-1 font-semibold underline underline-offset-4">
                Habla con ventas por WhatsApp <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </p>
          </div>
        </div>

        {/* Mobile and tablet: two screens and the diamond under the copy */}
        <div aria-hidden="true" className="relative mt-12 h-[540px] lg:hidden">
          <div data-rombo className="absolute right-0 top-0 scale-[.62] origin-top-right"><Rombo /></div>
          <CodeCard data-enter className="absolute left-0 top-6 w-[260px] -rotate-3 opacity-0" />
          <PaidCard data-enter className="absolute bottom-0 right-0 w-[270px] rotate-2 opacity-0" />
        </div>
        <p className="mt-6 font-code text-[11px] uppercase tracking-[.1em] text-noche/60 lg:absolute lg:bottom-6 lg:right-[3%] lg:mt-0">Pantallas de Vendra con datos de ejemplo</p>
      </div>
    </section>
  );
}
