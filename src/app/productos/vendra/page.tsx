import JsonLd from '@/components/site/JsonLd';
import PageHero from '@/components/site/PageHero';
import Scene, { BrandPage } from '@/components/site/Scene';
import Faq from '@/components/site/Faq';
import TrackView from '@/components/site/TrackView';
import Cta from '@/components/ui/Cta';
import VendraLogo from '@/components/vendra/VendraLogo';
import { CodeCard, PaidCard } from '@/components/home/cards';
import SaleJourney from '@/components/home/SaleJourney';
import TryCaja from '@/components/home/TryCaja';
import LeadSection from '@/components/leads/LeadSection';
import { VENDRA } from '@/content/products';
import { pageMetadata, softwareLd } from '@/lib/seo';

export const metadata = pageMetadata({
  title: VENDRA.seo.title, description: VENDRA.seo.description, path: VENDRA.path,
  image: { url: `${VENDRA.path}/opengraph-image`, alt: 'Vendra POS: vende en el piso, cobra en la caja' },
});

// Vendra context end to end: no FlightDev in the nav or menu while reading this page (VENDRA_BRAND_SYSTEM.md).
export default function VendraPage() {
  return (
    <BrandPage brand="vendra" label="Vendra POS">
      <TrackView product="vendra" />
      <JsonLd data={softwareLd({ name: VENDRA.name, description: VENDRA.seo.description, path: VENDRA.path, category: 'BusinessApplication' })} />
      <PageHero
        tone="voltaje"
        crumbs={[{ name: 'Productos', path: '/productos' }, { name: 'Vendra POS', path: VENDRA.path }]}
        title={<>Software POS para comercios que cobran en segundos.</>}
        lead="Vendra separa vender de cobrar: el vendedor arma el pedido en el piso, el cliente lleva un código de 4 dígitos a la caja y la cajera cobra. Para tiendas, ferreterías, restaurantes y distribuidoras en Colombia."
        actions={<>
          <Cta href="#demo" label="Pedir una demo" track="click_demo" product="vendra" />
          <Cta href="#pruebalo" label="Probar la caja" variant="secondary" />
        </>}
        aside={
          <figure aria-hidden="true" className="relative m-0 h-[470px] max-lg:hidden">
            <CodeCard className="absolute left-0 top-0 -rotate-3" />
            <PaidCard className="absolute bottom-0 right-0 rotate-2" />
            <span className="absolute right-0 top-2 inline-flex rounded-xl bg-noche px-4 py-3"><VendraLogo variant="pos" theme="dark" size={28} /></span>
          </figure>
        }
      />

      <Scene tone="nube" labelledBy="para-quien">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-6">
            <h2 id="para-quien" className="h2">Para negocios con fila en la caja.</h2>
            <p className="m-0 max-w-[56ch] text-lg leading-snug text-current/75">
              En un comercio con movimiento, el vendedor no puede dejar al cliente para ir a cobrar, la caja no puede depender del internet y el dueño necesita saber qué pasó en cada punto sin estar ahí. Vendra está construido para eso.
            </p>
          </div>
          <ul className="m-0 flex list-none flex-wrap content-start gap-3 p-0 lg:col-span-6 lg:pt-3">
            {VENDRA.segments.map(s => <li key={s} className="rounded-full border border-current/20 bg-white px-5 py-3 font-grotesk text-lg font-medium">{s}</li>)}
          </ul>
        </div>
      </Scene>

      <SaleJourney />
      <TryCaja />

      <Scene tone="blanco" labelledBy="funciones">
        <h2 id="funciones" className="h2">Lo que Vendra hace hoy.</h2>
        <dl className="m-0 mt-14 grid gap-px overflow-hidden rounded-3xl border border-current/10 bg-current/10 md:grid-cols-2">
          {VENDRA.features.map(f => (
            <div key={f.title} className="flex flex-col gap-3 bg-white p-8 lg:p-10">
              <dt className="flex flex-wrap items-center gap-3 font-grotesk text-2xl font-semibold tracking-[-.02em]">
                {f.title}{'optional' in f && f.optional && <span className="rounded-full border border-current/20 px-2.5 py-0.5 font-code text-[11px] font-normal text-current/70">Opcional</span>}
              </dt>
              <dd className="m-0 text-lg leading-snug text-current/75">{f.text}</dd>
            </div>
          ))}
        </dl>
      </Scene>

      <Scene tone="noche" labelledBy="dian">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <span className="eyebrow">Facturación electrónica</span>
            <h2 id="dian" className="h2">La factura sale de la misma caja.</h2>
            <p className="m-0 max-w-[48ch] text-lg leading-snug text-current/75">
              Al cobrar, Vendra emite la factura electrónica ante la DIAN con su número y CUFE. Eliges el paquete según cuántos documentos emite tu negocio.
            </p>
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
