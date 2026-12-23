import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Scene, { BrandPage } from '@/components/site/Scene';
import CtaBand from '@/components/site/CtaBand';
import ProductPanels from '@/components/site/ProductPanels';
import { AUTOMATION, SOFTWARE } from '@/content/services';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Productos SaaS para comercio, talleres y flotas',
  description: 'Portafolio de FlightDev: Vendra POS para comercios y Nexo, que reúne gestión de talleres automotrices (Nexo Taller) y control de flotas (FleetTrack) en Colombia.',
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
        <ProductPanels morph />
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
