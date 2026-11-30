'use client';

import { useLayoutEffect, useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VENDRA } from '@/content/products';
import s from './highlights.module.css';

gsap.registerPlugin(ScrollTrigger);

const H = VENDRA.highlights;
const N = H.length;
const pad = (i: number) => String(i + 1).padStart(2, '0');
// The reel sits at top: 50% of the pill; centring row i means moving it up by (i + .5) rows.
const reelAt = (i: number) => (-(i + 0.5) / N) * 100;

/** Scene 5: Vendra in numbers. A white pill on the Voltaje field whose number reel rolls with the scroll. */
export default function Highlights() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const el = root.current!;
        el.classList.add(s.live);
        const texts = gsap.utils.toArray<HTMLElement>('[data-hl-text]');
        const counts = gsap.utils.toArray<HTMLElement>('[data-hl-count]');
        gsap.set('[data-reel]', { yPercent: reelAt(0) });
        gsap.set(texts.slice(1), { autoAlpha: 0, y: 24 });
        gsap.set(counts.slice(1), { autoAlpha: 0, y: 8 });

        const tl = gsap.timeline({
          defaults: { ease: 'power3.inOut' },
          scrollTrigger: { trigger: el, start: 'top top', end: `+=${(N - 1) * 80}%`, pin: true, scrub: 0.6 },
        });
        tl.from('[data-pill]', { scale: 0.86, duration: 0.5, ease: 'power2.out' }).to({}, { duration: 0.3 });
        for (let i = 1; i < N; i++) {
          tl.addLabel(`h${i}`)
            .to('[data-reel]', { yPercent: reelAt(i), duration: 1 }, `h${i}`)
            .to(texts[i - 1], { autoAlpha: 0, y: -24, duration: 0.45 }, `h${i}`)
            .to(counts[i - 1], { autoAlpha: 0, y: -8, duration: 0.45 }, `h${i}`)
            .to([texts[i], counts[i]], { autoAlpha: 1, y: 0, duration: 0.45 }, `h${i}+=0.35`)
            .to({}, { duration: 0.6 }); // hold so each number can be read
        }
        return () => el.classList.remove(s.live);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} data-brand="vendra" data-nav-label="Vendra en números" data-nav-field="light" aria-labelledby="hl-t" className="bg-voltaje text-noche">
      {/* Static version: readable without JS, with reduced motion and by screen readers in the live version. */}
      <div className={`${s.list} gutter mx-auto max-w-[1440px] py-28`}>
        <h2 id="hl-t" className="font-code text-xs uppercase tracking-[.14em]">Vendra en números</h2>
        <ol className="mt-8">
          {H.map(h => (
            <li key={h.value} className="grid items-center gap-5 border-t border-noche/15 py-8 md:grid-cols-[auto_1fr] md:gap-10">
              <span className="inline-flex h-28 min-w-48 px-8 items-center justify-center rounded-full bg-white font-grotesk text-7xl font-semibold tabular-nums">{h.value}</span>
              <p className="max-w-md text-xl leading-snug [text-wrap:pretty]">{h.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className={`${s.stage} gutter mx-auto h-svh max-w-[1440px] content-center justify-items-center gap-8 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:justify-items-stretch lg:gap-12`}>
        <p aria-hidden="true" className="font-code text-xs uppercase tracking-[.14em] max-lg:text-center">
          Vendra en números
          <span className="mt-2 flex gap-2 text-sm text-noche/70 max-lg:justify-center">
            <span className={s.stack}>{H.map((h, i) => <span key={h.value} data-hl-count>{pad(i)}</span>)}</span>
            <span>•</span>
            <span>{pad(N - 1)}</span>
          </span>
        </p>

        <div className="flex flex-col items-center gap-8">
          <div data-pill aria-hidden="true" className={s.pill}>
            <div className={s.window}>
              <div data-reel className={s.reel}>
                {H.map(h => <div key={h.value} className={`${s.row} font-grotesk font-semibold tabular-nums tracking-[-.04em]`}>{h.value}</div>)}
              </div>
            </div>
          </div>
          <a href="#equipo" aria-label="Ir a la siguiente sección" className="grid size-14 place-items-center rounded-full border border-noche/25 transition-colors hover:bg-noche hover:text-voltaje">
            <ArrowDown size={22} aria-hidden="true" />
          </a>
        </div>

        <div aria-hidden="true" className={`${s.stack} max-w-sm max-lg:text-center lg:justify-self-end`}>
          {H.map(h => <p key={h.value} data-hl-text className="text-xl leading-snug [text-wrap:pretty] lg:text-2xl">{h.text}</p>)}
        </div>
      </div>
    </section>
  );
}
