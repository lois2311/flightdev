'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { VENDRA, FLEETTRACK } from '@/content/products';
import { AUTOMATION, SOFTWARE } from '@/content/services';
import { reducedMotion } from '@/lib/fx';
import MorphMark, { morphMark, type Brand } from './MorphMark';
import s from './nav.module.css';

// Sections opt in with data-brand, data-nav-label and data-nav-field ("light" | "dark"): the nav reads the element under
// it and takes each attribute from its closest ancestor, so a page wrapper can set brand and label and its scenes the field. While a Vendra section is under the nav, nothing of FlightDev shows (VENDRA_BRAND_SYSTEM.md: no
// "by flightdev" in a header or menu), and vice versa.
type Ctx = { brand: Brand; label: string; field: 'light' | 'dark' };

const LINKS: Record<Brand, { href: string; label: string }[]> = {
  vendra: [
    { href: `${VENDRA.path}#viaje`, label: 'Cómo funciona' },
    { href: `${VENDRA.path}#pruebalo`, label: 'Probar la caja' },
    { href: `${VENDRA.path}#funciones`, label: 'Funciones' },
    { href: `${VENDRA.path}#dian`, label: 'Factura electrónica' },
    { href: `${VENDRA.path}#demo`, label: 'Pedir una demo' },
    { href: '/', label: 'Volver al inicio' },
  ],
  flightdev: [
    { href: VENDRA.path, label: 'Vendra POS' },
    { href: SOFTWARE.path, label: 'Desarrollo de software' },
    { href: AUTOMATION.path, label: 'Automatización' },
    { href: FLEETTRACK.path, label: 'FleetTrack Pro' },
    { href: '/casos-de-exito', label: 'Casos de éxito' },
    { href: '/nosotros', label: 'Nosotros' },
    { href: '/blog', label: 'Blog' },
  ],
};
const CTA: Record<Brand, { label: string; cls: string }> = {
  vendra: { label: 'Pedir demo', cls: 'bg-voltaje text-noche hover:bg-voltaje-hover' },
  flightdev: { label: 'Hablemos', cls: 'bg-cielo text-white hover:bg-[#1f7bf0]' },
};
// The pill always contrasts with the field under it: ink on Voltaje (the lime mark needs a dark ground), smoked glass on
// dark fields, frosted paper on FlightDev's daylight field (where the plane takes its official dark fold).
const PILL = {
  ink: { pill: 'border-noche/10 bg-noche/85 text-hueso', btn: 'border-white/25 hover:bg-white/10' },
  glass: { pill: 'border-white/12 bg-white/[.08] text-hueso', btn: 'border-white/25 hover:bg-white/10' },
  paper: { pill: 'border-vuelo/10 bg-white/60 text-vuelo shadow-[0_8px_30px_-12px_rgba(12,35,64,.3)]', btn: 'border-vuelo/20 hover:bg-vuelo/5' },
};
const FOLD_ON_LIGHT = '#0C2340';

export default function BrandNav() {
  const [ctx, setCtx] = useState<Ctx>({ brand: 'vendra', label: 'Vendra POS', field: 'light' });
  const mark = useRef<SVGSVGElement | null>(null), dialog = useRef<HTMLDialogElement>(null);

  const path = usePathname();
  const first = useRef(true);

  // What sits under the nav: hit-test a point at the left edge of the nav band on scroll (one read per frame).
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      if (dialog.current?.open) return;
      const el = document.elementsFromPoint(6, 40).find(e => !e.closest('header'));
      const b = el?.closest<HTMLElement>('[data-brand]')?.dataset.brand as Brand | undefined;
      if (!el || !b) return;
      const label = el.closest<HTMLElement>('[data-nav-label]')?.dataset.navLabel ?? '';
      const field = el.closest<HTMLElement>('[data-nav-field]')?.dataset.navField === 'dark' ? 'dark' : 'light';
      setCtx(c => (c.brand === b && c.label === label && c.field === field ? c : { brand: b, label, field }));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [path]);

  // The whole page carries the active brand (selection colour, accents) and the mark unfolds plane <-> diamond.
  const tone = ctx.field === 'dark' ? 'glass' : ctx.brand === 'flightdev' ? 'paper' : 'ink';
  useEffect(() => {
    document.documentElement.dataset.brand = ctx.brand;
    if (mark.current) morphMark(mark.current, ctx.brand, { duration: first.current || reducedMotion() ? 0 : 0.8, fold: tone === 'paper' ? FOLD_ON_LIGHT : undefined });
    first.current = false;
  }, [ctx.brand, tone]);
  useEffect(() => () => { delete document.documentElement.dataset.brand; }, []);

  const home = ctx.brand === 'vendra' ? 'Vendra, inicio' : 'FlightDev, inicio';
  const close = () => dialog.current?.close();

  return (
    <>
      <header style={{ viewTransitionName: 'site-nav' }} className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 px-[clamp(12px,3vw,40px)] pt-4">
        <span className="w-[140px] max-md:hidden" />
        <nav aria-label="Principal" className={`pointer-events-auto mx-auto flex h-14 items-center gap-3 rounded-full border py-2 pl-3 pr-2 text-hueso backdrop-blur-xl transition-colors duration-500 ${PILL[tone].pill}`}>
          <Link href={ctx.brand === 'vendra' ? VENDRA.path : '/'} aria-label={home} className="grid size-9 place-items-center rounded-full">
            <span ref={el => { mark.current = el?.querySelector('svg') ?? null; }} className="contents"><MorphMark brand="vendra" size={26} /></span>
          </Link>
          <span aria-live="polite" className="min-w-[8.5rem] overflow-hidden font-grotesk text-[15px] font-medium">
            <span key={ctx.label} className={`block ${s.labelIn}`}>{ctx.label}</span>
          </span>
          <button type="button" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog" aria-label="Abrir menú"
            className={`grid size-10 place-items-center rounded-full border transition-colors ${PILL[tone].btn}`}>
            <Menu size={17} aria-hidden="true" />
          </button>
        </nav>
        <Link href={ctx.brand === 'vendra' ? `${VENDRA.path}#demo` : '/contacto'} data-track="click_contact" data-track-label={`nav ${ctx.brand}`}
          className={`pointer-events-auto inline-flex h-12 w-[140px] items-center justify-center gap-1.5 rounded-full font-semibold transition-colors duration-500 max-md:hidden ${ctx.brand === 'vendra' && ctx.field === 'light' ? 'bg-noche text-voltaje hover:bg-vuelo' : CTA[ctx.brand].cls}`}>
          {CTA[ctx.brand].label} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </header>

      <dialog ref={dialog} aria-label="Menú" onClick={e => { if (e.target === dialog.current) close(); }}
        className={`${s.menu} m-0 h-dvh max-h-none w-screen max-w-none p-0 ${ctx.brand === 'vendra' ? 'bg-voltaje text-noche' : 'bg-nube text-vuelo'}`}>
        <div className="gutter mx-auto flex h-full max-w-[1440px] flex-col pb-10 pt-6">
          <div className="flex items-center justify-between">
            <span className="grid size-12 place-items-center rounded-full bg-noche"><MorphMark brand={ctx.brand} size={26} /></span>
            <button type="button" onClick={close} aria-label="Cerrar menú" className="grid size-12 place-items-center rounded-full border border-current/25"><X size={20} aria-hidden="true" /></button>
          </div>
          <ul className="mt-auto">
            {LINKS[ctx.brand].map(l => (
              <li key={l.href} className="border-t border-current/15">
                <Link href={l.href} onClick={close} className="flex items-center justify-between py-3 font-grotesk text-[clamp(2rem,5vw,3.8rem)] font-semibold leading-none tracking-[-.04em] hover:opacity-70">
                  {l.label} <ArrowUpRight className="size-[.6em] shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
