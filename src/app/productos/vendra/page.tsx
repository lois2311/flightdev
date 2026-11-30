import JsonLd from '@/components/site/JsonLd';
import Hero from '@/components/home/Hero';
import Everything from '@/components/home/Everything';
import Highlights from '@/components/home/Highlights';
import Scene, { BrandPage } from '@/components/site/Scene';
import Faq from '@/components/site/Faq';
import TrackView from '@/components/site/TrackView';
import SaleJourney from '@/components/home/SaleJourney';
import TryCaja from '@/components/home/TryCaja';
import QueueStory from '@/components/vendra/QueueStory';
import SegmentLinks from '@/components/vendra/SegmentLinks';
import LeadSection from '@/components/leads/LeadSection';
import { VENDRA } from '@/content/products';
import { breadcrumbLd, pageMetadata, softwareLd } from '@/lib/seo';

export const metadata = pageMetadata({
  title: VENDRA.seo.title, description: VENDRA.seo.description, path: VENDRA.path, absoluteTitle: true,
  image: { url: `${VENDRA.path}/opengraph-image`, alt: 'Vendra POS: vende en el piso, cobra en la caja' },
});

// Vendra's home (ADR-005, decision 27). Vendra context end to end: no FlightDev in the nav or menu (VENDRA_BRAND_SYSTEM.md).
export default function VendraPage() {
  return (
    <BrandPage brand="vendra" label="Vendra POS">
      <TrackView product="vendra" />
      <JsonLd data={breadcrumbLd([{ name: 'Inicio', path: '/' }, { name: 'Productos', path: '/productos' }, { name: VENDRA.name, path: VENDRA.path }])} />
      <JsonLd data={softwareLd({
        name: VENDRA.name, description: VENDRA.seo.description, path: VENDRA.path, category: 'BusinessApplication',
        brand: 'Vendra', alternateName: VENDRA.aliases, featureList: VENDRA.features.map(f => f.title), audience: VENDRA.segments,
      })} />
      <Hero />

      <Scene tone="nube" labelledBy="para-quien" pad="pb-8 lg:py-0">
        <QueueStory />
      </Scene>

      <SaleJourney />
      <TryCaja />

      <Everything />
      <Highlights />

      <Scene tone="noche" labelledBy="dian">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <h2 id="dian" className="h2">La factura sale de la misma caja.</h2>
            <p className="m-0 max-w-[48ch] text-lg leading-snug text-current/75">
              Al cobrar, Vendra emite la factura electrónica ante la DIAN con su número y CUFE. Eliges el paquete según cuántos documentos emite tu negocio.
            </p>
            {VENDRA.priceFrom && (
              <p className="m-0 font-grotesk text-2xl font-semibold tracking-[-.02em]">Planes desde <span className="text-(--accent)">{VENDRA.priceFrom}</span></p>
            )}
          </div>
          <ul className="m-0 grid list-none gap-px self-end overflow-hidden rounded-3xl border border-current/15 bg-current/15 p-0 sm:grid-cols-3 lg:col-span-7">
            {[
              ['Desde 200', 'documentos', 'Para empezar a facturar sin pagar por volumen que no usas.'],
              ['Ilimitados', 'documentos', 'Para comercios con muchas ventas al día.'],
              ['Según tu', 'volumen', 'Un plan armado con la cantidad que emite tu operación.'],
            ].map(([big, small, text]) => (
              <li key={big} className="flex flex-col gap-3 bg-noche p-7">
                <span className="font-grotesk text-4xl font-semibold leading-none tracking-[-.03em] text-(--accent)">{big}</span>
                <span className="font-code text-xs uppercase tracking-[.14em] text-current/60">{small}</span>
                <span className="mt-2 leading-snug text-current/75">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </Scene>

      <Scene tone="nube" labelledBy="acompanamiento">
        <div className="grid gap-12 lg:grid-cols-12">
          <h2 id="acompanamiento" className="h2 lg:col-span-6">Hablas con el equipo que hace Vendra.</h2>
          <div className="flex flex-col gap-8 lg:col-span-5 lg:col-start-8 lg:pt-3">
            <p className="m-0 text-lg leading-snug text-current/75">
              Las grandes empresas de facturación atienden a demasiados clientes para acompañar bien el arranque. Nosotros configuramos Vendra contigo y sigues hablando con la misma gente después.
            </p>
            <ul className="m-0 flex list-none flex-col border-t border-current/15 p-0">
              {['Puesta en marcha con tus productos, puntos y usuarios', 'Configuración de la facturación electrónica', 'Soporte directo con el equipo que hace Vendra'].map(t => (
                <li key={t} className="border-b border-current/15 py-4 font-grotesk text-xl font-medium tracking-[-.01em]">{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </Scene>

      {VENDRA.testimonials.length > 0 && (
        <Scene tone="nube" labelledBy="clientes">
          <h2 id="clientes" className="h2 max-w-[18ch]">Comercios que ya venden con Vendra.</h2>
          <ul className="m-0 mt-12 grid list-none gap-px overflow-hidden rounded-3xl border border-current/15 bg-current/15 p-0 md:grid-cols-2">
            {VENDRA.testimonials.map(t => (
              <li key={t.name} className="flex flex-col justify-between gap-8 bg-nube p-7">
                <blockquote className="m-0 font-grotesk text-xl font-medium leading-snug tracking-[-.01em]">“{t.quote}”</blockquote>
                <p className="m-0 text-sm text-current/70"><b className="font-semibold text-current">{t.name}</b> · {t.business}, {t.city}</p>
              </li>
            ))}
          </ul>
        </Scene>
      )}

      <SegmentLinks />

      <Faq items={VENDRA.faqs} tone="blanco" />

      <LeadSection
        title="Pide una demo de Vendra"
        text="Te mostramos una venta completa, del piso a la caja, con productos parecidos a los de tu negocio."
        points={['Demostración en línea de 30 minutos', 'Revisamos tu forma de vender y cobrar', 'Te decimos con claridad si Vendra encaja o no']}
        product="vendra"
        formName="vendra"
      />
    </BrandPage>
  );
}
