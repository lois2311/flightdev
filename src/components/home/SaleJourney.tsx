'use client';

import { useLayoutEffect, useRef } from 'react';
import { Hash, ReceiptText, ShoppingBasket, Wallet } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VENDRA } from '@/content/products';
import { CodeCard, OrderCard, PayCard, Receipt } from './cards';
import s from './journey.module.css';

gsap.registerPlugin(ScrollTrigger);

const WORDS = [
  { word: 'Arma.', icon: ShoppingBasket, color: 'text-cielo-claro', tile: 'bg-cielo-claro' },
  { word: 'Código.', icon: Hash, color: 'text-voltaje', tile: 'bg-voltaje' },
  { word: 'Cobra.', icon: Wallet, color: 'text-warn', tile: 'bg-warn' },
  { word: 'Recibo.', icon: ReceiptText, color: 'text-hueso', tile: 'bg-hueso' },
];

function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[44px] bg-[#050c18] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,.7)] ring-1 ring-white/10">
      <div className="mx-auto mb-2 h-5 w-24 rounded-full bg-black" />
      {children}
    </div>
  );
}

const PANELS = [
  <Phone key="p"><OrderCard className="border-0 shadow-none" /></Phone>,
  <CodeCard key="c" className="scale-110" />,
  <PayCard key="y" className="scale-110" />,
  <Receipt key="r" />,
];

/** Scene 2: one sale travels from the sales floor to the receipt. Pinned and scroll-linked on desktop; a plain list everywhere else. */
export default function SaleJourney() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const el = root.current!;
        el.classList.add(s.pinned);
        const q = gsap.utils.selector(el);
        const words = q('[data-word]'), descs = q('[data-desc]'), panels = q('[data-panel]');

        gsap.set(words.slice(1), { opacity: 0.18 });
        gsap.set([...descs.slice(1), ...panels.slice(1)], { autoAlpha: 0 });

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut', duration: 0.5 },
          scrollTrigger: { trigger: el, start: 'top top', end: '+=240%', pin: true, scrub: 0.7 },
        });
        // Step 1 settles: the order fills up item by item.
        tl.from(q('li:nth-child(1) [data-item]'), { opacity: 0, x: -24, stagger: 0.12, duration: 0.3 });
        tl.to(q('[data-progress]'), { scaleX: 0.25, ease: 'none', duration: 0.3 }, '<');

        for (let i = 1; i < 4; i++) {
          tl.addLabel(`step${i}`, '+=0.35')
            .to(panels[i - 1], { xPercent: -30, autoAlpha: 0 }, `step${i}`)
            .fromTo(panels[i], { xPercent: 35, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1 }, `step${i}+=0.1`)
            .to(words[i - 1], { opacity: 0.18 }, `step${i}`)
            .to(words[i], { opacity: 1 }, `step${i}`)
            .to(descs[i - 1], { autoAlpha: 0, y: -12, duration: 0.3 }, `step${i}`)
            .fromTo(descs[i], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.3 }, `step${i}+=0.25`)
            .to(q('[data-progress]'), { scaleX: (i + 1) / 4, ease: 'none' }, `step${i}`);
        }
        // Inside the screens: digits drop in, the receipt feeds out of the printer.
        tl.from(q('li:nth-child(2) [data-digit]'), { y: -36, opacity: 0, stagger: 0.06, duration: 0.25 }, 'step1+=0.35');
        tl.from(q('li:nth-child(4) [data-paper]'), { yPercent: -100, ease: 'none', duration: 0.7 }, 'step3+=0.3');
        tl.to({}, { duration: 0.4 }); // let the receipt rest before the pin releases

        return () => el.classList.remove(s.pinned);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="viaje" ref={root} data-brand="vendra" data-nav-label="Cómo funciona" data-nav-field="dark" aria-labelledby="viaje-t" className="relative bg-noche text-hueso">
      <div className="gutter mx-auto flex w-full max-w-[1440px] items-end justify-between gap-6 pt-24 lg:pt-28">
        <div>
          <h2 id="viaje-t" className="font-code text-xs uppercase tracking-[.14em] text-muted">El viaje de una venta</h2>
          <p className="mt-3 max-w-md text-lg text-niebla">Así sale una venta en Vendra, del piso a la caja.</p>
        </div>
        <span aria-hidden="true" className="hidden h-px w-40 origin-left bg-white/15 lg:block"><span data-progress className="block h-px origin-left scale-x-0 bg-voltaje" /></span>
      </div>

      <ol className={`gutter mx-auto w-full max-w-[1440px] pb-20 ${s.list}`}>
        {WORDS.map(({ word, icon: Icon, color, tile }, i) => (
          <li key={word} className={s.step}>
            <p data-word className={`flex items-center gap-[.25em] font-grotesk text-[clamp(3rem,6.6vw,7.25rem)] font-semibold leading-[.95] tracking-[-.04em] ${color}`}>
              <span aria-hidden="true" className={`grid size-[.78em] shrink-0 place-items-center rounded-[.2em] text-noche ${tile}`}><Icon className="size-[.46em]" strokeWidth={2.2} /></span>
              {word}
            </p>
            <p data-desc className="max-w-sm text-lg leading-snug text-niebla">
              <span className="mb-1 block font-code text-xs uppercase tracking-[.12em] text-muted">{String(i + 1).padStart(2, '0')} · {VENDRA.flow[i].step}</span>
              {VENDRA.flow[i].text}
            </p>
            <div data-panel aria-hidden="true">{PANELS[i]}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}
