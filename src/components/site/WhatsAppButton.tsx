'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { waLink } from '@/config';

// The opening line tells sales where the person came from before they say a word.
const message = (path: string) =>
  path.startsWith('/productos/vendra') ? 'Hola, me interesa Vendra POS para mi negocio. ¿Me pueden contar más?'
  : path.startsWith('/productos/fleettrack') ? 'Hola, me interesa FleetTrack Pro para mi flota. ¿Me pueden contar más?'
  : 'Hola, vengo de la página de FlightDev y quiero más información.';

/** Floating WhatsApp: the channel Colombian shop owners actually use. Clicks count as `click_contact` (Meta: Contact) via ClientFx. */
export default function WhatsAppButton() {
  const path = usePathname();
  // Appears once the hero is behind (it would cover the headline copy) and steps aside while a lead form is on screen
  // (it would cover its fields, and that visitor is already converting).
  const [scrolled, setScrolled] = useState(false);
  const [formInView, setFormInView] = useState(false);
  useEffect(() => {
    const check = () => setScrolled(scrollY > innerHeight * 0.35);
    check();
    addEventListener('scroll', check, { passive: true });
    const seen = new Set<Element>();
    const io = new IntersectionObserver(entries => {
      for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
      setFormInView(seen.size > 0);
    });
    document.querySelectorAll('form[aria-busy]').forEach(f => io.observe(f));
    return () => { removeEventListener('scroll', check); io.disconnect(); };
  }, [path]);
  const shown = scrolled && !formInView;

  return (
    // Noche plate: WhatsApp green alone vanishes on Vendra's Voltaje fields; the ring keeps it visible on dark scenes.
    <a href={waLink(message(path))} target="_blank" rel="noopener" data-track="click_contact" data-track-label="whatsapp-flotante"
      aria-label="Escríbenos por WhatsApp (se abre en una pestaña nueva)"
      className={`fixed bottom-4 right-4 z-50 inline-flex h-12 items-center gap-2 rounded-full bg-noche px-4 font-semibold text-hueso shadow-[0_12px_30px_-10px_rgba(0,0,0,.6)] ring-1 ring-white/15 transition-[opacity,translate] duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] motion-reduce:transition-none sm:bottom-6 sm:right-6 ${shown ? 'opacity-100' : 'pointer-events-none invisible translate-y-2 opacity-0'}`}>
      <MessageCircle aria-hidden="true" className="size-5 text-[#25D366]" strokeWidth={2.4} />
      <span>WhatsApp</span>
    </a>
  );
}
