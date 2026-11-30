'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Vendi from '@/components/vendra/Vendi';
import { VENDRA } from '@/content/products';

gsap.registerPlugin(ScrollTrigger);

/** Scene 7: closing. Vendi walks up and waves while the section is on screen. */
export default function Closing() {
  const root = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-vendi]', { y: 160, rotation: -8, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'top 30%', scrub: 0.6 } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} data-brand="vendra" data-nav-label="Vendra POS" data-nav-field="dark" aria-labelledby="cl-t" className="overflow-hidden bg-noche text-hueso">
      <div className="gutter mx-auto grid max-w-[1440px] items-center gap-12 py-28 lg:grid-cols-12 lg:py-40">
        <div data-vendi className="mx-auto w-fit lg:col-span-4 lg:col-start-2">
          <Vendi animacion={inView ? 'saludo' : null} cuerpo pose="saluda" tamano={300} decorative />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 id="cl-t" className="font-grotesk text-[clamp(2.8rem,6vw,6.5rem)] font-semibold leading-[.92] tracking-[-.045em] [text-wrap:balance]">
            Cobra tu próxima venta con Vendra.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-snug text-hueso/75 [text-wrap:pretty]">
            Te mostramos la caja con los productos de tu comercio, y una persona del equipo te acompaña a ponerla en marcha.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/contacto" data-track="click_contact" data-track-label="v4 cierre" className="inline-flex h-14 items-center gap-2 rounded-xl bg-voltaje px-6 text-lg font-semibold text-noche transition-colors hover:bg-voltaje-hover">
              Pedir una demo <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
            <Link href={VENDRA.path} className="inline-flex h-14 items-center rounded-xl border border-white/20 px-6 text-lg font-semibold transition-colors hover:bg-white/5">
              Ver funciones y planes
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
