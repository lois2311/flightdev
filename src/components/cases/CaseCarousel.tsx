'use client';

import Image, { type StaticImageData } from 'next/image';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { CarouselMotion } from './caseCarouselMotion';
import styles from './CaseCarousel.module.css';

export type CaseCover = { image: StaticImageData; alt: string };

export default function CaseCarousel({ covers }: { covers: readonly CaseCover[] }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const [enhanced, setEnhanced] = useState(false);
  const instructions = useId();

  useEffect(() => {
    const viewport = viewportRef.current;
    const surface = surfaceRef.current;
    const strip = stripRef.current;
    const firstTile = strip?.querySelector('li');
    if (!viewport || !surface || !strip || !firstTile) return;
    const elements = { viewport, surface, strip, firstTile };

    const lifetime = new AbortController();
    let motion: CarouselMotion | undefined;
    let inView = false;
    let parentActive = true;
    let attempted = false;

    function fallback() {
      motion?.dispose();
      motion = undefined;
      setEnhanced(false);
    }

    function updateActivity() {
      const active = inView && !document.hidden && parentActive;
      motion?.setActive(active);
      if (!active || attempted) return;

      attempted = true;
      void import('./caseCarouselMotion')
        .then(({ createCarouselMotion }) => {
          lifetime.signal.throwIfAborted();
          return createCarouselMotion({
            ...elements,
            urls: covers.map(({ image }) => image.src),
            signal: lifetime.signal,
            onReady: () => setEnhanced(true),
            onFailure: fallback,
          });
        })
        .then((controller) => {
          if (lifetime.signal.aborted) {
            controller.dispose();
            return;
          }
          motion = controller;
          updateActivity();
        })
        .catch(() => {
          if (!lifetime.signal.aborted) fallback();
        });
    }

    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateActivity();
    });
    visibility.observe(viewport);
    document.addEventListener('visibilitychange', updateActivity);

    function onParentMessage(event: MessageEvent) {
      if (window.parent === window || event.source !== window.parent || event.origin !== window.location.origin) return;
      if (event.data?.type !== 'still-active' || typeof event.data.active !== 'boolean') return;
      parentActive = event.data.active;
      updateActivity();
    }
    window.addEventListener('message', onParentMessage);

    return () => {
      lifetime.abort();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', updateActivity);
      window.removeEventListener('message', onParentMessage);
      motion?.dispose();
    };
  }, [covers]);

  function onStaticKey(event: KeyboardEvent<HTMLDivElement>) {
    const strip = stripRef.current;
    const tile = strip?.firstElementChild;
    if (enhanced || !strip || !tile || event.altKey || event.ctrlKey || event.metaKey) return;

    const gap = parseFloat(getComputedStyle(strip).columnGap);
    const step = tile.getBoundingClientRect().width + gap;
    switch (event.key) {
      case 'ArrowLeft': strip.scrollBy({ left: -step, behavior: 'instant' }); break;
      case 'ArrowRight': strip.scrollBy({ left: step, behavior: 'instant' }); break;
      case 'Home': strip.scrollTo({ left: 0, behavior: 'instant' }); break;
      default: return;
    }
    event.preventDefault();
  }

  return (
    <>
      <div
        ref={viewportRef}
        className={styles.viewport}
        data-renderer={enhanced ? 'webgl' : 'static'}
        role="group"
        aria-label="Capturas de AG Cleaning Service"
        aria-describedby={instructions}
        tabIndex={0}
        onKeyDown={onStaticKey}
      >
        <ul ref={stripRef} className={styles.strip} role="list">
          {covers.map(({ image, alt }) => (
            <li key={image.src} className={styles.tile}>
              <Image src={image} alt={alt} unoptimized draggable={false} />
            </li>
          ))}
        </ul>
        <div ref={surfaceRef} className={styles.surface} aria-hidden="true" />
      </div>
      <p id={instructions} className="m-0 mt-3 text-center font-code text-xs text-hueso/65">
        Desliza o arrastra para explorar.
        <span className="sr-only"> Usa las flechas para avanzar o retroceder. Pulsa Inicio para volver a la primera captura.</span>
      </p>
    </>
  );
}
