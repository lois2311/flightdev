import JsonLd from '@/components/site/JsonLd';
import Hero from '@/components/home/Hero';
import Everything from '@/components/home/Everything';
import Highlights from '@/components/home/Highlights';
import Scene, { BrandPage } from '@/components/site/Scene';
import Faq from '@/components/site/Faq';
import TrackView from '@/components/site/TrackView';
import TrackSectionView from '@/components/site/TrackSectionView';
import SaleJourney from '@/components/home/SaleJourney';
import TryCaja from '@/components/home/TryCaja';
import QueueStory from '@/components/vendra/QueueStory';
import SegmentLinks from '@/components/vendra/SegmentLinks';
import LeadSection from '@/components/leads/LeadSection';
import { waLink } from '@/config';
import { CATALOG, cop, PRICE_PROMISE, SHOW_PRICES } from '@/content/pricing';
import { VENDRA, getVendraConversionState } from '@/content/products';
import { breadcrumbLd, pageMetadata, softwareLd } from '@/lib/seo';

export const metadata = pageMetadata({
  title: VENDRA.seo.title, description: VENDRA.seo.description, path: VENDRA.path, absoluteTitle: true,
  image: { url: `${VENDRA.path}/opengraph-image`, alt: 'Vendra POS: vende en el piso, cobra en la caja' },
});

// Vendra's home (ADR-005, decision 27). Vendra context end to end: no FlightDev in the nav or menu (VENDRA_BRAND_SYSTEM.md).
export default function VendraPage() {
  const conversion = getVendraConversionState(VENDRA);

  return (
    <BrandPage brand="vendra" label="Vendra POS">
      <TrackView product="vendra" />
      <JsonLd data={breadcrumbLd([{ name: 'Inicio', path: '/' }, { name: 'Productos', path: '/productos' }, { name: VENDRA.name, path: VENDRA.path }])} />
      <JsonLd data={softwareLd({
        name: VENDRA.name, description: VENDRA.seo.description, path: VENDRA.path, category: 'BusinessApplication',
        brand: 'Vendra', alternateName: VENDRA.aliases, featureList: VENDRA.features.map(f => f.title), audience: VENDRA.segments,
        startingPriceCop: VENDRA.startingPriceCop,
      })} />
      <Hero />

      <Scene tone="nube" labelledBy="para-quien" pad="pb-8 lg:py-0">
        <QueueStory />
      </Scene>

      <SaleJourney />
      <TryCaja />

      <Everything />
      <Highlights />

      <Scene tone="noche" id="planes" labelledBy="dian">
        <TrackSectionView event="pricing_view" product="vendra" label="vendra-planes-dian" />
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <h2 id="dian" className="h2">La factura sale de la misma caja.</h2>
            <p className="m-0 max-w-[48ch] text-lg leading-snug text-current/75">
              Al cobrar, Vendra emite la factura electrónica ante la DIAN con su número y CUFE. Empiezas con lo que necesitas hoy, desde una tienda pequeña hasta varios almacenes, sin pagar por volumen que no usas.
            </p>
            {SHOW_PRICES && <p className="m-0 max-w-[48ch] text-lg leading-snug text-current/75"><b className="font-semibold text-current">{PRICE_PROMISE[0]}</b> {PRICE_PROMISE[1]}</p>}
            {conversion.hasPriceFrom && (
              <p className="m-0 font-grotesk text-2xl font-semibold tracking-[-.02em]">Planes desde <span className="text-(--accent)">{VENDRA.priceFrom}</span></p>
            )}
            <div className="flex flex-wrap gap-3 pt-1">
              <a href="#demo" data-track="product_cta_click" data-track-label="vendra-cotizar-plan" data-product="vendra"
                className="btn btn-primary">
                {conversion.showQuoteCta ? 'Cotizar plan para mi negocio' : 'Pedir demostración'}
              </a>
              <a href={waLink('Hola, quiero cotizar un plan de Vendra POS con facturación electrónica DIAN para mi negocio.')}
                target="_blank" rel="noopener noreferrer"
                data-track="whatsapp_click" data-track-label="vendra-planes-whatsapp" data-product="vendra"
                className="btn btn-secondary text-hueso">
                Consultar por WhatsApp
              </a>
            </div>
          </div>
          {conversion.hasPublicPlans ? (
            <ul className="m-0 grid list-none gap-px self-end overflow-hidden rounded-3xl border border-current/15 bg-current/15 p-0 sm:grid-cols-3 lg:col-span-7">
              {VENDRA.plans.map(plan => (
                <li key={plan.name} className="flex flex-col gap-3 bg-noche p-7">
                  <span className="font-code text-xs uppercase tracking-[.14em] text-current/60">{plan.audience}</span>
                  <span className="font-grotesk text-2xl font-semibold leading-tight tracking-[-.02em]">{plan.name}</span>
                  <span className="font-grotesk text-3xl font-semibold leading-none tracking-[-.03em] text-(--accent)">{plan.price}</span>
                  <span className="font-code text-xs text-current/60">{plan.billing} · {plan.documents}</span>
                  <span className="mt-2 leading-snug text-current/75">{plan.summary}</span>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="m-0 grid list-none gap-px self-end overflow-hidden rounded-3xl border border-current/15 bg-current/15 p-0 sm:grid-cols-2 lg:col-span-7">
              {CATALOG.vendra.plans.map(plan => (
                <li key={plan.id} className="flex flex-col gap-3 bg-noche p-7">
                  <h3 className="m-0 font-grotesk text-3xl font-semibold leading-none tracking-[-.03em] text-(--accent)">{plan.name}</h3>
                  {SHOW_PRICES && <span className="font-semibold tabular-nums">{plan.monthly ? `${cop(plan.monthly)} al mes, más ${cop(plan.setup!)} de instalación` : 'A cotizar'}</span>}
                  <ul className="m-0 flex list-none flex-col gap-2 p-0 leading-snug text-current/75">
                    {plan.includes.map(t => <li key={t}>{t}</li>)}
                    {plan.apart && <li>Se paga aparte: {plan.apart}</li>}
                  </ul>
                </li>
              ))}
            </ul>
          )}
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
