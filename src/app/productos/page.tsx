import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Scene, { BrandPage } from '@/components/site/Scene';
import CtaBand from '@/components/site/CtaBand';
import VendraLogo from '@/components/vendra/VendraLogo';
import FleetTrackWordmark from '@/components/fleettrack/FleetTrackWordmark';
import { CodeCard, PaidCard } from '@/components/home/cards';
import { FLEETTRACK, VENDRA } from '@/content/products';
import { AUTOMATION, SOFTWARE } from '@/content/services';
import fleetPanel from '@/content/media/fleettrack-command-center.webp';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Productos SaaS para comercio y transporte',
  description: 'Portafolio de FlightDev: Vendra POS, punto de venta y caja para comercios, y FleetTrack Pro, gestión de flotas para empresas de transporte en Colombia.',
  path: '/productos',
});

export default function ProductsPage() {
  return (
    <BrandPage label="Productos">
      <PageHero
        crumbs={[{ name: 'Productos', path: '/productos' }]}
        title={<>Software propio para operaciones reales.</>}
        lead="Cada producto de FlightDev nació de una operación concreta y se usa todos los días. Los mantenemos nosotros: soporte, actualizaciones y las caídas de internet de un sábado."
      />

      <Scene tone="nube" pad="pb-24 lg:pb-32" label="Portafolio">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Each panel carries its product's field and brand, so the nav follows it too. */}
          <Link href={VENDRA.path} data-brand="vendra" data-nav-label="Vendra POS" data-track="view_product" data-product={VENDRA.slug}
            className="group relative flex min-h-[620px] flex-col overflow-hidden rounded-[32px] bg-voltaje p-8 text-noche lg:p-12">
            <span className="inline-flex w-fit rounded-xl bg-noche px-4 py-3"><VendraLogo variant="pos" theme="dark" size={26} /></span>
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
      </Scene>

      <Scene tone="blanco" labelledBy="medida">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-5 lg:col-span-6">
            <h2 id="medida" className="h2">¿Tu operación no encaja en ninguno de los dos?</h2>
            <p className="m-0 max-w-lg text-lg leading-snug text-current/75">El mismo equipo que mantiene nuestros productos desarrolla software y automatiza procesos para otras empresas.</p>
          </div>
          <ul className="m-0 list-none border-t border-current/15 p-0 lg:col-span-5 lg:col-start-8">
            {[SOFTWARE, AUTOMATION].map(s => (
              <li key={s.path} className="border-b border-current/15">
                <Link href={s.path} className="group flex items-center justify-between gap-6 py-6">
                  <span className="font-grotesk text-2xl font-semibold tracking-[-.02em]">{s.name}</span>
                  <ArrowUpRight size={24} aria-hidden="true" className="shrink-0 text-(--accent) transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Scene>

      <CtaBand title="Agenda una demostración del producto que te interesa." text="Te mostramos el producto con un escenario parecido al tuyo y te decimos con claridad si encaja." label="Pedir una demo" />
    </BrandPage>
  );
}
