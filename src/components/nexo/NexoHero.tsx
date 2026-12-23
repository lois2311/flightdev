'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import Breadcrumbs from '@/components/site/Breadcrumbs';
import Scene from '@/components/site/Scene';
import Cta from '@/components/ui/Cta';
import { NexoLogo } from './NexoMarks';
import { NEXO } from '@/content/products';
import { reducedMotion } from '@/lib/fx';

/** Opening scene for /productos/nexo: flat Noche field, endorsed logo, one primary + one secondary CTA, and the animated Nexo mark video. */
export default function NexoHero({ heading }: { heading: ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const isReduced = reducedMotion();
    setReduced(isReduced);
    if (isReduced) {
      setPaused(true);
      videoRef.current?.pause();
    }
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  return (
    <Scene tone="nexo-noche" pad="pb-16 pt-28 lg:pb-24 lg:pt-36">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
          <Breadcrumbs items={[{ name: 'Productos', path: '/productos' }, { name: 'Nexo', path: NEXO.path }]} />

          <div className="pt-1">
            <NexoLogo variant="endorsed" theme="dark" height={36} />
          </div>

          {heading}

          <p className="m-0 max-w-[36rem] text-lg leading-relaxed text-niebla lg:text-xl">
            Tu taller automotriz y tu flota, conectados en una sola aplicación. Nexo Taller controla recepción, órdenes de trabajo, cotizaciones y factura electrónica DIAN; FleetTrack opera vehículos, conductores, turnos y costos.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Cta href="#demo" label="Pedir una demo" track="product_cta_click" product="nexo" />
            <Cta href="#tablero" label="Ver el tablero en vivo" variant="secondary" />
          </div>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <div className="overflow-hidden rounded-[16px] border border-white/10 bg-nexo-superficie">
            <div className="relative aspect-video w-full bg-nexo-noche">
              {reduced ? (
                <div className="grid h-full w-full place-items-center p-8">
                  <NexoLogo variant="horizontal" theme="dark" height={52} />
                </div>
              ) : (
                <video
                  ref={videoRef}
                  src="/nexo/nexo-logo-animado.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-label="Animación oficial del símbolo de Nexo"
                  className="h-full w-full object-cover"
                />
              )}
              {!reduced && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={paused ? 'Reproducir animación del logo' : 'Pausar animación del logo'}
                  className="absolute bottom-3 right-3 grid size-9 cursor-pointer place-items-center rounded-[8px] border border-white/15 bg-nexo-noche/85 text-hueso transition-[background-color,transform] duration-150 hover:bg-nexo-seleccion active:scale-[0.97]"
                >
                  {paused ? <Play size={16} strokeWidth={1.5} aria-hidden="true" /> : <Pause size={16} strokeWidth={1.5} aria-hidden="true" />}
                </button>
              )}
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-3 font-code text-xs text-niebla">
              <span>Nexo Taller · FleetTrack</span>
              <span className="text-hueso/80">Una sola aplicación</span>
            </div>
          </div>
        </div>
      </div>
    </Scene>
  );
}
