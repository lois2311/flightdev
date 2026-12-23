import { ViewTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import VendraLogo from '@/components/vendra/VendraLogo';
import { FleetTrackMonogram, NexoLogo, NexoTallerMonogram } from '@/components/nexo/NexoMarks';
import { CodeCard, PaidCard } from '@/components/home/cards';
import { NEXO, VENDRA } from '@/content/products';
import diagnosticoImg from '@/content/media/nexo/diagnostico-elevador.jpeg';

/** The two products side by side, each on its own field and brand (shared by /productos and the FlightDev home). */
export default function ProductPanels({ morph = false }: { morph?: boolean }) {
  const plate = <span className="inline-flex w-fit rounded-xl bg-noche px-4 py-3"><VendraLogo variant="pos" theme="dark" size={26} /></span>;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Each panel carries its product's field and brand, so the nav follows it too. */}
      <Link href={VENDRA.path} data-brand="vendra" data-nav-label="Vendra POS" data-track="product_cta_click" data-track-label="panel-vendra" data-product={VENDRA.slug}
        className="group relative flex min-h-[620px] flex-col overflow-hidden rounded-[32px] bg-voltaje p-8 text-noche lg:p-12">
        {/* On /productos the plate morphs into Vendra's hero. Not on the home: the door already owns that name, and duplicates abort the transition. */}
        {morph ? <ViewTransition name="vendra-logo" share="morph" default="none">{plate}</ViewTransition> : plate}
        <h2 className="mt-8 max-w-[14ch] font-grotesk text-[clamp(2rem,3.4vw,3.2rem)] font-semibold leading-[.95] tracking-[-.04em]">{VENDRA.tagline}</h2>
        <p className="mt-4 max-w-md text-lg leading-snug text-noche/75">{VENDRA.summary}</p>
        <span className="mt-6 inline-flex items-center gap-2 font-semibold underline-offset-4 group-hover:underline">Conocer Vendra POS <ArrowUpRight size={18} aria-hidden="true" /></span>
        <div aria-hidden="true" className="relative mt-auto h-56 transition-transform duration-500 group-hover:-translate-y-2">
          <CodeCard className="absolute -bottom-10 left-0 w-[260px] -rotate-3" />
          <PaidCard className="absolute -bottom-16 right-0 w-[270px] rotate-2 max-sm:hidden" />
        </div>
      </Link>

      <Link href={NEXO.path} data-brand="nexo" data-nav-label="Nexo" data-nav-field="dark" data-track="product_cta_click" data-track-label="panel-nexo" data-product={NEXO.slug}
        className="group relative flex min-h-[620px] flex-col overflow-hidden rounded-[32px] border border-white/10 bg-nexo-noche p-8 text-hueso transition-colors duration-150 hover:border-white/20 lg:p-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <NexoLogo variant="horizontal" theme="dark" height={32} />
          <div className="flex items-center gap-4 text-xs text-niebla">
            <span className="inline-flex items-center gap-2">
              <NexoTallerMonogram size={18} /> Taller
            </span>
            <span className="inline-flex items-center gap-2">
              <FleetTrackMonogram size={18} /> FleetTrack
            </span>
          </div>
        </div>
        <h2 className="mt-8 max-w-[14ch] font-grotesk text-[clamp(2rem,3.4vw,3.2rem)] font-semibold leading-[.95] tracking-[-.04em]">Del ingreso a la entrega</h2>
        <p className="mt-4 max-w-md text-lg leading-snug text-niebla">{NEXO.summary}</p>
        <span className="mt-6 inline-flex items-center gap-2 font-semibold text-chispa underline-offset-4 group-hover:underline">Conocer Nexo <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" /></span>
        <div className="relative mt-auto pt-8">
          <div className="overflow-hidden rounded-[16px] border border-white/10 bg-nexo-superficie">
            <Image
              src={diagnosticoImg}
              alt="Técnico automotriz diagnosticando un vehículo en elevador con tablet Nexo"
              sizes="(min-width: 1024px) 640px, 92vw"
              className="aspect-[16/10] w-full object-cover object-[50%_22%]"
            />
          </div>
        </div>
      </Link>
    </div>
  );
}
