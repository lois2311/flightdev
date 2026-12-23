'use client';

import { useLayoutEffect, useRef, ViewTransition } from 'react';
import Link from 'next/link';
import FlightDevLogo from '@/components/site/FlightDevLogo';
import VendraLogo from '@/components/vendra/VendraLogo';
import { NexoTallerLogo } from '@/components/nexo/NexoMarks';
import { NEXO, VENDRA } from '@/content/products';
import { SOFTWARE } from '@/content/services';
import { cop, planOf, SHOW_PRICES, type ProductId } from '@/content/pricing';
import { DIR, TALL, mountPaperStage } from './paperStageMotion';
import s from './paper.module.css';

const RECEIPT = planOf('vendra', 'comercio');

const Still = ({ wide, tall, alt }: { wide: string; tall: string; alt: string }) => (
  <picture data-still className={s.still}>
    <source media={TALL} srcSet={`${DIR}/${tall}.webp`} />
    <img src={`${DIR}/${wide}.webp`} srcSet={`${DIR}/${wide}.webp 1920w, ${DIR}/x/${wide}.webp 2560w`} sizes="100vw" alt={alt} loading="lazy" fetchPriority="low" />
  </picture>
);

/**
 * The home's first screens: one sheet of paper that the visitor folds by scrolling. It leaves Vendra's printer as a
 * receipt, folds into FlightDev's plane and opens in the workshop as Nexo's work order. With reduced motion or without
 * scripting the same three scenes stack as stills (paper.module.css).
 * data-wide: screens of scroll where a text shows. data-tall: seconds of the vertical film.
 */
export default function PaperStage({ onQuote }: { onQuote: (product: ProductId) => void }) {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => mountPaperStage(root.current!), []);

  return (
    <section ref={root} aria-labelledby="home-t" data-own-whatsapp className={s.worlds}>
      <h1 id="home-t" className="sr-only">FlightDev: Vendra POS para comercios, Nexo Taller y software para empresas en Colombia</h1>
      {/* Anchors at each stop, so the nav, deep links and the back button work with native scrolling. */}
      <span id="vendra" className={s.stop} /><span id="proyectos" className={s.stop} /><span id="nexo" className={s.stop} />

      <div data-stage className={s.stage}>
        <picture className={`${s.box} ${s.poster}`} aria-hidden="true">
          <source media={TALL} srcSet={`${DIR}/v0.webp`} />
          <img src={`${DIR}/001.webp`} alt="" fetchPriority="high" />
        </picture>
        <canvas width={1920} height={1080} aria-hidden="true" className={s.box} />
        <video muted playsInline preload="none" poster={`${DIR}/v0.webp`} aria-hidden="true" tabIndex={-1} className={s.box} />
        <div aria-hidden="true" className={s.fibre} />

        <article data-scene="vendra" data-brand="vendra" data-nav-label="Vendra POS" data-nav-field="light" className={`${s.scene} scene-light bg-voltaje text-noche`}>
          <div className={s.box}>
            <Still wide="049" tall="v1" alt="Un recibo de papel sobre fondo verde lima" />
            <div data-ink data-wide=".7,1.42" data-tall="2.1,2.35" className={`${s.sheet} ${s.receipt}`}>
              <div className={s.line}><VendraLogo theme="light" className={s.sheetLogo} /></div>
              <p className={`${s.line} ${s.plan}`}>Plan {RECEIPT.name}</p>
              {RECEIPT.includes.map(t => <p key={t} className={`${s.line} ${s.detail}`}>{t}</p>)}
              <p className={`${s.line} ${s.total}`}>
                {SHOW_PRICES ? 'Al mes' : 'Precio'} <strong className={SHOW_PRICES ? '' : s.words}>{SHOW_PRICES ? cop(RECEIPT.monthly!) : 'A cotizar'}</strong>
              </p>
            </div>
          </div>
          <div data-copy data-on="" data-wide="-1,1.5" data-tall="-1,2.9" className={s.copy}>
            {/* Named like Vendra's hero: on "Conocer Vendra" the plate and the line travel into the product page. */}
            <ViewTransition name="vendra-logo" share="morph" default="none">
              <span className={`${s.logo} inline-flex w-fit rounded-xl bg-noche px-4 py-3`}><VendraLogo variant="pos" theme="dark" size={24} /></span>
            </ViewTransition>
            <ViewTransition name="vendra-headline" share="morph" default="none">
              <h2>Vende en el piso. Cobra en la caja.</h2>
            </ViewTransition>
            <p>Con Vendra, el vendedor no deja al cliente para ir a cobrar y las filas se mueven.</p>
            <div className={s.actions}>
              <a href="#cotizar" onClick={() => onQuote('vendra')} data-track="product_cta_click" data-track-label="papel-cotizar" data-product="vendra" className="btn btn-primary glass">Cotizar Vendra</a>
              <Link href={VENDRA.path} data-track="product_cta_click" data-track-label="papel-conocer" data-product="vendra" className="btn btn-secondary glass">Conocer Vendra</Link>
            </div>
          </div>
          <p data-on="" data-wide="-1,.25" data-tall="-2,-1" className={s.hint}>Baja para imprimir el recibo</p>
        </article>

        <article data-scene="proyectos" data-brand="flightdev" data-nav-label="Software para empresas" data-nav-field="light" className={`${s.scene} scene-light bg-nube text-noche`}>
          <div className={s.box}><Still wide="217" tall="v2" alt="Un avión de papel azul sobre una cordillera de papel" /></div>
          <div data-copy data-wide="2.45,3.5" data-tall="7.6,11.3" className={s.copy}>
            <FlightDevLogo height={34} className={s.logo} />
            <h2>Software para empresas en Colombia</h2>
            <p>Construimos el proceso que no cabe en ninguna herramienta del mercado.</p>
            <div className={s.actions}>
              <a href="#cotizar" onClick={() => onQuote('software')} data-track="cta_click" data-track-label="papel-proyecto" className="btn btn-primary glass">Contar mi proyecto</a>
              <Link href={SOFTWARE.path} data-track="cta_click" data-track-label="papel-conocer-software" className="btn btn-secondary glass">Cómo trabajamos</Link>
            </div>
          </div>
        </article>

        <article data-scene="nexo" data-brand="nexo" data-nav-label="Nexo Taller" data-nav-field="dark" className={`${s.scene} scene-dark bg-nexo-noche text-hueso`}>
          <div className={s.box}>
            <Still wide="493" tall="v3" alt="Una hoja en una tabla con gancho, junto a un taller de papel" />
            <div data-ink data-wide="4.55,99" data-tall="20.4,99" className={`${s.sheet} ${s.order}`}>
              <div className={s.line}><NexoTallerLogo theme="light" className={s.sheetLogo} /></div>
              <p className={`${s.line} ${s.detail}`}>Orden OT-0482</p>
              <p className={`${s.line} ${s.plate}`}>KLM 482</p>
              <p className={`${s.line} ${s.detail} ${s.wideOnly}`}>Mazda 3 Touring, 45.210 km</p>
              <p className={`${s.line} ${s.detail} ${s.wideOnly}`}>Trabajo<strong>Cambio de pastillas y rectificación de discos</strong></p>
              <p className={`${s.line} ${s.detail}`}>Total aprobado<strong>$1.840.000</strong></p>
            </div>
          </div>
          <div data-copy data-wide="4,99" data-tall="13,99" className={s.copy}>
            <NexoTallerLogo theme="dark" height={40} className={s.logo} />
            <h2>Del ingreso a la entrega.</h2>
            <p>Cada placa avanza de recepción a entrega. Tu cliente aprueba desde su celular.</p>
            <div className={s.actions}>
              <a href="#cotizar" onClick={() => onQuote('nexo')} data-track="product_cta_click" data-track-label="papel-cotizar" data-product="nexo" className="btn btn-primary glass">Cotizar Nexo Taller</a>
              <Link href={NEXO.path} data-track="product_cta_click" data-track-label="papel-conocer" data-product="nexo" className="btn btn-secondary glass">Conocer Nexo</Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
