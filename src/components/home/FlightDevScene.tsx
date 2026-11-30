'use client';

import { useLayoutEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FLEETTRACK } from '@/content/products';
import { AUTOMATION, SOFTWARE } from '@/content/services';
import MorphMark, { morphMark } from '@/components/site/MorphMark';

gsap.registerPlugin(ScrollTrigger);

const WORK = [
  { href: FLEETTRACK.path, title: FLEETTRACK.name, text: FLEETTRACK.tagline },
  { href: SOFTWARE.path, title: 'Desarrollo de software', text: 'Sistemas internos, portales y plataformas SaaS.' },
  { href: AUTOMATION.path, title: 'Automatización e integraciones', text: 'Conectamos tus herramientas y automatizamos tareas repetitivas.' },
  { href: '/casos-de-exito', title: 'Caso AG Cleaning Service', text: 'Cotizaciones, reservas y pagos en una sola plataforma.' },
];
const PLANE_FOLD_ON_LIGHT = '#0C2340';

/** Scene 6: FlightDev, the team behind Vendra. Daylight field; the Vendra diamond folds back into the paper plane as it enters. */
export default function FlightDevScene() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const svg = root.current!.querySelector('[data-big-mark] svg')!;
        // Start as the diamond, end as the plane: the fold is the brand handover.
        morphMark(svg, 'vendra', { duration: 0 });
        const tl = morphMark(svg, 'flightdev', { duration: 1, fold: PLANE_FOLD_ON_LIGHT, ease: 'none' }).pause(); // scrubbed: shape follows scroll 1:1
        ScrollTrigger.create({ trigger: root.current, start: 'top 80%', end: 'top 20%', scrub: 0.6, animation: tl });
        gsap.fromTo('[data-big-mark]', { rotate: -25, scale: 0.8 }, { rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'top 20%', scrub: 0.6 } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="equipo" data-brand="flightdev" data-nav-label="FlightDev" data-nav-field="light" aria-labelledby="fd-t" className="bg-nube text-vuelo">
      <div className="gutter mx-auto grid max-w-[1440px] gap-12 py-28 lg:grid-cols-12 lg:py-36">
        <div className="lg:col-span-6">
          <div data-big-mark className="w-fit origin-center"><MorphMark brand="flightdev" fold={PLANE_FOLD_ON_LIGHT} size={160} /></div>
          <p className="mt-10 font-code text-xs uppercase tracking-[.14em] text-[#1C63C4]">El equipo detrás de Vendra</p>
          <h2 id="fd-t" className="mt-4 font-grotesk text-[clamp(2.6rem,4.6vw,5rem)] font-semibold leading-[.95] tracking-[-.04em] [text-wrap:balance]">
            Construimos Vendra. Podemos construir lo tuyo.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-snug text-vuelo/80 [text-wrap:pretty]">
            FlightDev es un estudio de software de Manizales. Además de Vendra, creamos productos y desarrollamos software para empresas que necesitan operar mejor.
          </p>
          <Link href="/contacto" data-track="click_contact" data-track-label="v4 flightdev" className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-cielo px-5 font-semibold text-white transition-colors hover:bg-[#1f7bf0]">
            Cuéntanos tu proyecto <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <ul className="self-end lg:col-span-5 lg:col-start-8">
          {WORK.map(w => (
            <li key={w.href} className="border-t border-vuelo/15 last:border-b">
              <Link href={w.href} className="group flex items-center justify-between gap-6 py-6">
                <span>
                  <span className="block font-grotesk text-2xl font-semibold tracking-[-.02em] lg:text-3xl">{w.title}</span>
                  <span className="mt-1 block text-vuelo/70">{w.text}</span>
                </span>
                <ArrowUpRight size={26} aria-hidden="true" className="shrink-0 text-[#1C63C4] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
