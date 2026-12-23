import Link from 'next/link';
import { LogOut, Plus } from 'lucide-react';
import { signOut } from '@/app/crm/actions';
import Tabs from '@/components/crm/Tabs';
import { PRIMARY } from '@/components/crm/ui';
import MorphMark from '@/components/site/MorphMark';

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-vuelo/12 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-3 sm:gap-3 sm:px-6">
          <Link href="/" aria-label="Ir al sitio de FlightDev" className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg max-sm:hidden"><MorphMark brand="flightdev" size={26} fold="#0C2340" /></Link>
          <Tabs />
          <Link href="/crm/nuevo" className={`${PRIMARY} shrink-0 max-sm:size-11 max-sm:px-0`}><Plus size={18} aria-hidden="true" /><span className="max-sm:sr-only">Nuevo lead</span></Link>
          <form action={signOut}><button aria-label="Salir del CRM" title="Salir" className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-vuelo/5"><LogOut size={18} aria-hidden="true" /></button></form>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">{children}</div>
    </>
  );
}
