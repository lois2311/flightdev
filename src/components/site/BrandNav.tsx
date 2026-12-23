'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Menu, X } from 'lucide-react';
import { VENDRA, NEXO } from '@/content/products';
import { AUTOMATION, SOFTWARE } from '@/content/services';
import { NAV_CONTEXT } from '@/lib/fx';
import { NexoLogo, NexoSymbol } from '@/components/nexo/NexoMarks';
import VendraLogo from '@/components/vendra/VendraLogo';
import FlightDevLogo from './FlightDevLogo';
import MorphMark, { type Brand } from './MorphMark';
import s from './nav.module.css';

// Sections opt in with data-brand, data-nav-label and data-nav-field ("light" | "dark"): the nav reads the element under
// it and takes each attribute from its closest ancestor, so a page wrapper can set brand and label and its scenes the field.
type NavBrand = Brand | 'nexo';
type Ctx = { brand: NavBrand; label: string; field: 'light' | 'dark' };

const LINKS: Record<NavBrand, { href: string; label: string }[]> = {
  vendra: [
    { href: `${VENDRA.path}#viaje`, label: 'Cómo funciona' },
    { href: `${VENDRA.path}#pruebalo`, label: 'Probar la caja' },
    { href: `${VENDRA.path}#funciones`, label: 'Funciones' },
    { href: `${VENDRA.path}#planes`, label: 'Planes y factura DIAN' },
    { href: `${VENDRA.path}#demo`, label: 'Pedir una demo' },
    { href: '/', label: 'Volver al inicio' },
  ],
  nexo: [
    { href: `${NEXO.path}#recorrido`, label: 'Del ingreso a la entrega' },
    { href: `${NEXO.path}#tablero`, label: 'Tablero en vivo' },
    { href: `${NEXO.path}#modulos`, label: 'Taller y FleetTrack' },
    { href: `${NEXO.path}#preguntas`, label: 'Preguntas frecuentes' },
    { href: `${NEXO.path}#demo`, label: 'Pedir una demo' },
    { href: '/', label: 'Volver a flightdev' },
  ],
  flightdev: [
    { href: VENDRA.path, label: 'Vendra POS' },
    { href: NEXO.path, label: 'Nexo (Taller y Flotas)' },
    { href: SOFTWARE.path, label: 'Desarrollo de software' },
    { href: AUTOMATION.path, label: 'Automatización' },
    { href: '/casos-de-exito', label: 'Casos de éxito' },
    { href: '/nosotros', label: 'Nosotros' },
    { href: '/blog', label: 'Blog' },
  ],
};
const CTA: Record<NavBrand, { label: string; cls: string }> = {
  vendra: { label: 'Pedir demo', cls: 'bg-voltaje/85 text-noche' },
  nexo: { label: 'Pedir demo', cls: 'bg-chispa/86 text-nexo-noche' },
  flightdev: { label: 'Hablemos', cls: 'bg-[#0f57bd]/90 text-white [--glow:.15]' },
};
// The pill always contrasts with the field under it: ink on Voltaje (the lime mark needs a dark ground), smoked glass on
// dark fields, frosted paper on FlightDev's daylight field (where the plane takes its official dark fold).
const PILL = {
  ink: { pill: 'border-noche/10 bg-noche/85 text-hueso', btn: 'border-white/25 hover:bg-white/10' },
  glass: { pill: 'border-white/12 bg-noche/75 text-hueso', btn: 'border-white/25 hover:bg-white/10' },
  paper: { pill: 'border-vuelo/10 bg-white/85 text-vuelo shadow-[0_8px_30px_-12px_rgba(12,35,64,.3)]', btn: 'border-vuelo/20 hover:bg-vuelo/5' },
};
const FOLD_ON_LIGHT = '#0C2340';

// Always in sight, with the products' own logos. On the home they jump to each scene of the paper stage; on the rest of
// FlightDev's pages they lead to each page. Inside a product its logo stands alone and the way out reads "Inicio": the
// Vendra manual keeps flightdev out of its header (VENDRA_BRAND_SYSTEM.md, ADR-005 decision 11).
// `label` matches the scene's data-nav-label.
const TABS: { brand: NavBrand; label: string; stop: string; href: string }[] = [
  { brand: 'vendra', label: 'Vendra POS', stop: '#vendra', href: VENDRA.path },
  { brand: 'flightdev', label: 'Software para empresas', stop: '#proyectos', href: SOFTWARE.path },
  { brand: 'nexo', label: 'Nexo Taller', stop: '#nexo', href: NEXO.path },
];
const TAB = 'inline-flex h-11 min-w-11 items-center justify-center rounded-full transition-colors duration-300 hover:bg-current/10 aria-[current]:bg-current/15';
function BrandLogo({ brand, theme, symbol }: { brand: NavBrand; theme: 'dark' | 'light'; symbol?: boolean }) {
  if (brand === 'vendra') return <VendraLogo variant={symbol ? 'symbol' : 'horizontal'} theme={theme} size={symbol ? 22 : 18} />;
  if (brand === 'nexo') return symbol ? <NexoSymbol size={22} theme={theme} /> : <NexoLogo theme={theme} height={19} />;
  return symbol ? <MorphMark brand="flightdev" size={24} fold={theme === 'light' ? FOLD_ON_LIGHT : undefined} /> : <FlightDevLogo theme={theme} height={21} />;
}

export default function BrandNav() {
  const [ctx, setCtx] = useState<Ctx>({ brand: 'vendra', label: 'Vendra POS', field: 'light' });
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname(), onHome = path === '/';
  const product = path.startsWith(VENDRA.path) ? 'vendra' : path.startsWith(NEXO.path) ? 'nexo' : null;

  // What sits under the nav: hit-test a point at the left edge of the nav band. A few times a second while scrolling, not
  // on every frame: each reading makes the browser finish its layout first, and it was the page's largest cost on phones.
  useEffect(() => {
    let raf = 0, timer = 0;
    const read = () => {
      raf = timer = 0;
      if (dialog.current?.open) return;
      const el = document.elementsFromPoint(6, 40).find(e => !e.closest('header'));
      const b = el?.closest<HTMLElement>('[data-brand]')?.dataset.brand as NavBrand | undefined;
      if (!el) return;
      const label = el.closest<HTMLElement>('[data-nav-label]')?.dataset.navLabel ?? '';
      const field = el.closest<HTMLElement>('[data-nav-field]')?.dataset.navField === 'dark' ? 'dark' : 'light';
      setCtx(c => (c.brand === (b ?? c.brand) && c.label === label && c.field === field ? c : { brand: b ?? c.brand, label, field }));
    };
    const onScroll = () => { timer ||= window.setTimeout(read, 120); };
    const onContext = () => { raf ||= requestAnimationFrame(read); };
    read();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    addEventListener(NAV_CONTEXT, onContext);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); removeEventListener(NAV_CONTEXT, onContext); cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [path]);

  const tone = ctx.field === 'dark' ? 'glass' : ctx.brand === 'flightdev' ? 'paper' : 'ink', theme = tone === 'paper' ? 'light' : 'dark';

  const menu = product ?? 'flightdev'; // outside a product the menu lists the whole site, whatever scene is behind it
  const ctaHref = onHome ? '#cotizar' : ctx.brand === 'vendra' ? `${VENDRA.path}#demo` : ctx.brand === 'nexo' ? `${NEXO.path}#demo` : '/contacto';
  const close = () => dialog.current?.close();

  return (
    <>
      <header style={{ viewTransitionName: 'site-nav' }} className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-2 px-[clamp(12px,3vw,40px)] pt-4 md:gap-3">
        <div className="w-[140px] max-md:hidden">
          {!product && (
            <Link href="/" aria-label="FlightDev, inicio" className={`pointer-events-auto inline-flex h-12 items-center rounded-full border px-4 backdrop-blur-xl transition-colors duration-500 ${PILL[tone].pill}`}>
              <FlightDevLogo theme={theme} height={20} />
            </Link>
          )}
        </div>
        <nav aria-label="Principal" className={`pointer-events-auto mx-auto flex h-14 items-center gap-1 rounded-full border p-1.5 backdrop-blur-xl transition-colors duration-500 ${PILL[tone].pill}`}>
          {product && <>
            <Link href="/" aria-label="Volver al inicio" className={`${TAB} gap-2 font-medium md:px-3.5`}><ArrowLeft size={17} aria-hidden="true" /><span className="max-md:hidden">Inicio</span></Link>
            <Link href={product === 'vendra' ? VENDRA.path : NEXO.path} className={`${TAB} px-3.5`}><BrandLogo brand={product} theme={theme} /></Link>
          </>}
          {!product && !onHome && <Link href="/" aria-label="FlightDev, inicio" className={`${TAB} md:hidden`}><BrandLogo brand="flightdev" theme={theme} symbol /></Link>}
          {!product && TABS.map(t => {
            const props = {
              'aria-label': t.label, 'aria-current': (onHome ? ctx.label === t.label : path === t.href) || undefined,
              className: `${TAB} md:px-3.5 ${t.brand === 'flightdev' && !onHome ? 'max-md:hidden' : ''}`,
              children: <>
                <span className="contents md:hidden"><BrandLogo brand={t.brand} theme={theme} symbol /></span>
                <span className="contents max-md:hidden">{t.brand === 'flightdev' ? <span className="font-medium">Software</span> : <BrandLogo brand={t.brand} theme={theme} />}</span>
              </>,
            };
            return onHome ? <a key={t.brand} href={t.stop} {...props} /> : <Link key={t.brand} href={t.href} {...props} />;
          })}
          <span aria-live="polite" className="sr-only">{ctx.label}</span>
          <button type="button" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog" aria-label="Abrir menú"
            className={`ml-1 grid size-11 place-items-center rounded-full border transition-colors ${PILL[tone].btn}`}>
            <Menu size={17} aria-hidden="true" />
          </button>
        </nav>
        <Link href={ctaHref} data-track={onHome ? 'cta_click' : ctx.brand === 'flightdev' ? 'contact_click' : 'product_cta_click'} data-track-label={onHome ? 'nav-cotizar' : `nav-${ctx.brand}`} data-product={ctx.brand === 'flightdev' ? undefined : ctx.brand}
          className={`glass pointer-events-auto inline-flex h-12 items-center justify-center gap-1.5 font-semibold md:w-[140px] ${onHome ? 'max-md:px-3.5' : 'max-md:hidden'} ${ctx.brand === 'vendra' && ctx.field === 'light' ? 'bg-noche/72 text-voltaje' : CTA[ctx.brand].cls}`}>
          {onHome ? 'Cotizar' : <>{CTA[ctx.brand].label} <ArrowUpRight size={16} aria-hidden="true" /></>}
        </Link>
      </header>

      <dialog ref={dialog} aria-label="Menú" onClick={e => { if (e.target === dialog.current) close(); }}
        className={`${s.menu} m-0 h-dvh max-h-none w-screen max-w-none p-0 ${menu === 'vendra' ? 'bg-voltaje text-noche' : menu === 'nexo' ? 'bg-nexo-noche text-hueso' : 'bg-nube text-vuelo'}`}>
        <div className="gutter mx-auto flex h-full max-w-[1440px] flex-col pb-10 pt-6">
          <div className="flex items-center justify-between">
            <span className="inline-flex h-12 items-center rounded-full bg-noche px-5"><BrandLogo brand={menu} theme="dark" /></span>
            <button type="button" onClick={close} aria-label="Cerrar menú" className="grid size-12 place-items-center rounded-full border border-current/25"><X size={20} aria-hidden="true" /></button>
          </div>
          <ul className="mt-auto">
            {LINKS[menu].map(l => (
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
