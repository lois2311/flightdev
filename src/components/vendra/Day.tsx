'use client';

import { useEffect, useRef, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import piso from '@/content/media/vendra/piso.webp';
import caja from '@/content/media/vendra/caja.webp';
import cierreFoto from '@/content/media/vendra/cierre-foto.webp';
import casa from '@/content/media/vendra/casa.webp';
import ticket from '@/content/media/vendra/ticket.webp';
import pago from '@/content/media/vendra/pago.webp';
import cierre from '@/content/media/vendra/cierre.webp';
import medios from '@/content/media/vendra/medios-dia.webp';
import { reducedMotion } from '@/lib/fx';
import s from './day.module.css';

type Moment = { title: string; text: string; photo: StaticImageData; alt: string; paper: string; detail: StaticImageData; detailAlt: string; width: number };

const MOMENTS: Moment[] = [
  {
    title: 'El vendedor se queda con el cliente',
    text: 'Arma el pedido en su celular mientras busca cada cosa. Al terminar, Vendra le da el código de cuatro dígitos.',
    photo: piso, alt: 'Un vendedor en el pasillo de una ferretería con Vendra abierto en el celular', paper: '#b4e854',
    detail: ticket, detailAlt: 'Pedido de 3 productos por $25.000, listo para generar el código', width: 270,
  },
  {
    title: 'La caja cobra con cuatro dígitos',
    text: 'La cajera digita el código y ve los productos con su total. Escoge cómo paga el cliente y cobra, con el teclado o con el mouse.',
    photo: caja, alt: 'La caja de una ferretería con una venta cargada en Vendra', paper: '#9cc4f5',
    detail: pago, detailAlt: 'Formas de pago: efectivo, transferencia por Nequi, Daviplata o Bancolombia, datáfono y pago mixto', width: 250,
  },
  {
    title: 'El cierre dice si la plata cuadra',
    text: 'Primero cuentas el efectivo del cajón, sin ver el valor esperado. Después Vendra compara y deja escrita cualquier diferencia.',
    photo: cierreFoto, alt: 'Cierre de caja al final del día, con las monedas sobre el mostrador', paper: '#f3cf8e',
    detail: cierre, detailAlt: 'Efectivo contado $1.385.000, diferencia $0: cuadra', width: 340,
  },
  {
    title: 'El dueño revisa desde su casa',
    text: 'Ventas netas, medios de pago y la comparación con la semana anterior, de un punto o de todos.',
    photo: casa, alt: 'El dueño del negocio mira el resumen de ventas en un computador portátil', paper: '#c9d4e3',
    detail: medios, detailAlt: 'Medios de pago de la semana: efectivo, transferencia y datáfono', width: 290,
  },
];
const N = MOMENTS.length;

/** Torn top and bottom edges as a polygon. Seeded, so server and client tear the same paper. */
function torn(seed: number) {
  let n = seed;
  const bite = () => (n = (n * 9301 + 49297) % 233280) / 233280 * 2.6 + 0.4;
  const xs = Array.from({ length: 27 }, (_, i) => (i / 26) * 100);
  const top = xs.map(x => `${x.toFixed(1)}% ${bite().toFixed(2)}%`), bottom = xs.reverse().map(x => `${x.toFixed(1)}% ${(100 - bite()).toFixed(2)}%`);
  return `polygon(${[...top, ...bottom].join()})`;
}

/**
 * One working day in four photos. Each photo tears over the last one as the page scrolls; the slip on top is a crop of
 * the real screen. Structure from 21st.dev's "Torn Portrait Scroll" (@sajad); the wipes are plain CSS here.
 * Without scripting or motion the four moments are a list.
 */
export default function Day() {
  const root = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const place = () => {
      const box = root.current!.getBoundingClientRect();
      setNow(Math.min(N - 1, Math.max(0, Math.floor((-box.top / (box.height - innerHeight)) * N))));
    };
    place();
    addEventListener('scroll', place, { passive: true });
    return () => removeEventListener('scroll', place);
  }, []);

  const go = (i: number) => {
    const box = root.current!.getBoundingClientRect();
    scrollTo({ top: scrollY + box.top + ((i + 0.5) / N) * (box.height - innerHeight), behavior: reducedMotion() ? 'instant' : 'smooth' });
  };

  return (
    <section id="viaje" aria-labelledby="viaje-t" data-nav-field="light" className="scene-light overflow-x-clip bg-nube text-vuelo">
      <div ref={root} className={s.track} style={{ '--n': N } as React.CSSProperties}>
        <div className={`${s.stage} gutter mx-auto max-w-[1440px]`}>
          <div className={s.lead}>
            <h2 id="viaje-t" className={s.heading}>Un día con Vendra, del primer cliente al cierre</h2>
            <ol className={s.index}>
              {MOMENTS.map((m, i) => (
                <li key={m.title}>
                  <button type="button" onClick={() => go(i)} aria-current={i === now ? 'step' : undefined}>{m.title}</button>
                </li>
              ))}
            </ol>
          </div>
          {MOMENTS.map((m, i) => (
            <article key={m.title} data-on={i === now || undefined} data-torn={i <= now || undefined} className={s.moment} style={{ zIndex: i }}>
              <div className={s.collage}>
                <div aria-hidden="true" className={s.paper} style={{ background: m.paper, clipPath: torn(101 + i * 13) }} />
                <div className={s.photo}>
                  <Image src={m.photo} alt={m.alt} sizes="(max-width: 1023px) 86vw, 480px" style={{ clipPath: torn(17 + i * 31) }} />
                </div>
                <Image src={m.detail} alt={m.detailAlt} sizes={`${m.width}px`} className={s.detail} style={{ width: m.width }} />
              </div>
              <div className={s.text}>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <p className="gutter m-0 mx-auto max-w-[1440px] pb-10 text-sm text-current/60">Escenas ilustrativas. Las pantallas son las de Vendra, con datos de ejemplo.</p>
    </section>
  );
}
