import { ViewTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import VendraLogo from '@/components/vendra/VendraLogo';
import FleetTrackWordmark from '@/components/fleettrack/FleetTrackWordmark';
import { CodeCard, PaidCard } from '@/components/home/cards';
import { FLEETTRACK, VENDRA } from '@/content/products';
import fleetPanel from '@/content/media/fleettrack-command-center.webp';

/** The two products side by side, each on its own field and brand (shared by /productos and the FlightDev home). */
export default function ProductPanels({ morph = false }: { morph?: boolean }) {
  const plate = <span className="inline-flex w-fit rounded-xl bg-noche px-4 py-3"><VendraLogo variant="pos" theme="dark" size={26} /></span>;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Each panel carries its product's field and brand, so the nav follows it too. */}
      <Link href={VENDRA.path} data-brand="vendra" data-nav-label="Vendra POS" data-track="view_product" data-product={VENDRA.slug}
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
      <Link href={FLEETTRACK.path} data-nav-field="dark" data-track="view_product" data-product={FLEETTRACK.slug}
        className="group relative flex min-h-[620px] flex-col overflow-hidden rounded-[32px] bg-noche p-8 text-hueso lg:p-12">
        <FleetTrackWordmark className="text-[28px]" />
        <h2 className="mt-8 max-w-[14ch] font-grotesk text-[clamp(2rem,3.4vw,3.2rem)] font-semibold leading-[.95] tracking-[-.04em]">{FLEETTRACK.tagline}</h2>
        <p className="mt-4 max-w-md text-lg leading-snug text-hueso/75">{FLEETTRACK.summary}</p>
        <span className="mt-6 inline-flex items-center gap-2 font-semibold text-cielo-claro underline-offset-4 group-hover:underline">Conocer FleetTrack Pro <ArrowUpRight size={18} aria-hidden="true" /></span>
        <div className="relative mt-auto translate-x-10 translate-y-16 transition-transform duration-500 group-hover:translate-y-12">
          <Image src={fleetPanel} alt="" sizes="(min-width: 1024px) 640px, 92vw" className="h-auto w-full rounded-2xl ring-1 ring-white/10" />
        </div>
      </Link>
    </div>
  );
}
