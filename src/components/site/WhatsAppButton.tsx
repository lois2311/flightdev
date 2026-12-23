'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { waLink } from '@/config';

// The opening line tells sales where the person came from before they say a word.
const message = (path: string) =>
  path.startsWith('/productos/vendra') ? 'Hola, me interesa Vendra POS para mi negocio. ¿Me pueden contar más?'
  : path.startsWith('/productos/nexo') || path.startsWith('/productos/fleettrack') ? 'Hola, me interesa Nexo (Taller y FleetTrack). ¿Me pueden contar más?'
  : 'Hola, vengo de la página de FlightDev y quiero más información.';

/** Floating WhatsApp: the channel Colombian shop owners actually use. Clicks count as `click_contact` (Meta: Contact) via ClientFx. */
export default function WhatsAppButton() {
  const path = usePathname();
  // Appears once the hero is behind (it would cover the headline copy) and steps aside while a lead form is on screen
  // (it would cover its fields, and that visitor is already converting) or a section that brings its own way to WhatsApp.
  const [scrolled, setScrolled] = useState(false);
  const [formInView, setFormInView] = useState(false);
  const [hasDemo, setHasDemo] = useState(false);
  useEffect(() => {
    setHasDemo(!!document.getElementById('demo'));
    const check = () => setScrolled(scrollY > innerHeight * 0.35);
    check();
    addEventListener('scroll', check, { passive: true });
    const seen = new Set<Element>();
    const io = new IntersectionObserver(entries => {
      for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
      setFormInView(seen.size > 0);
    });
    document.querySelectorAll('form[aria-busy], [data-own-whatsapp]').forEach(f => io.observe(f));
    return () => { removeEventListener('scroll', check); io.disconnect(); };
  }, [path]);
  const shown = scrolled && !formInView;

  const productContext = path.startsWith('/productos/vendra') ? 'vendra'
    : path.startsWith('/productos/nexo') || path.startsWith('/productos/fleettrack') ? 'nexo'
    : undefined;

  return (
    // Noche plate: WhatsApp green alone vanishes on Vendra's Voltaje fields; the ring keeps it visible on dark scenes.
    // Pages with a #demo form get the demo request joined to it in one bar (Apple's sticky buy pill): one place, two ways to talk.
    <div className={`fixed bottom-4 right-4 z-50 flex h-12 items-center gap-1 rounded-full bg-noche p-1 shadow-[0_12px_30px_-10px_rgba(0,0,0,.6)] ring-1 ring-white/15 transition-[opacity,translate] duration-300 motion-reduce:transition-none sm:bottom-6 sm:right-6 ${shown ? 'opacity-100' : 'pointer-events-none invisible translate-y-2 opacity-0'}`}>
      {hasDemo && (
        <a href="#demo" data-track="product_cta_click" data-track-label="pildora-demo" data-product={productContext}
          className={`inline-flex h-full items-center rounded-full px-4 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${path.startsWith('/productos/nexo') ? 'bg-chispa text-nexo-noche hover:bg-chispa-hover focus-visible:outline-cielo-claro' : 'bg-voltaje text-noche hover:bg-voltaje-hover focus-visible:outline-voltaje'}`}>
          Pedir demo
        </a>
      )}
      <a href={waLink(message(path))} target="_blank" rel="noopener noreferrer" data-track="whatsapp_click" data-track-label="whatsapp-flotante" data-product={productContext}
        aria-label="Escríbenos por WhatsApp (se abre en una pestaña nueva)"
        className="inline-flex h-full items-center gap-2 rounded-full px-3 font-semibold text-hueso transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]">
        <MessageCircle aria-hidden="true" className="size-5 text-[#25D366]" strokeWidth={2.4} />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
