'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { TALL, COUNT, frameAt, frameUrl, momentAt, mountFilm, type Film } from './filmMotion';
import s from './film.module.css';

/** from / to: screens of scroll where the text shows. still: the screen whose picture stands for the scene without motion. */
export type FilmScene = { id: string; from: number; to: number; still: number; alt: string; copy: ReactNode };

/**
 * The opening of a product page: the paper scene the visitor plays by scrolling. Four texts, one film.
 * Without scripting or with reduced motion the scenes stack as stills.
 */
export default function ProductFilm({ film, scenes, label, field, className }: {
  film: Film; scenes: FilmScene[]; label: string; field: 'light' | 'dark'; className: string;
}) {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => mountFilm(root.current!, film), [film]);
  const still = (tall: boolean, screens: number) => frameUrl(film.dir, tall, frameAt(momentAt(film.route, screens), COUNT[tall ? 'tall' : 'wide']));

  return (
    <section ref={root} aria-label={label} data-nav-field={field} data-field={field} className={`${s.film} ${className}`}
      style={{ '--screens': film.route[film.route.length - 1][0] + 1 } as React.CSSProperties}>
      <div className={s.stage}>
        <picture className={`${s.box} ${s.poster}`} aria-hidden="true">
          <source media={TALL} srcSet={still(true, 0)} />
          <img src={still(false, 0)} alt="" fetchPriority="high" />
        </picture>
        <canvas width={1920} height={1080} aria-hidden="true" className={s.box} />
        <div aria-hidden="true" className={s.fibre} />
        {scenes.map((scene, i) => (
          <article key={scene.id} className={s.scene}>
            <picture className={`${s.box} ${s.still}`}>
              <source media={TALL} srcSet={still(true, scene.still)} />
              <img src={still(false, scene.still)} alt={scene.alt} loading="lazy" />
            </picture>
            <div data-from={scene.from} data-to={scene.to} data-on={i === 0 ? '' : undefined} className={s.copy}>{scene.copy}</div>
          </article>
        ))}
        <p className={s.note}>Pantallas reales con datos de ejemplo</p>
      </div>
    </section>
  );
}
