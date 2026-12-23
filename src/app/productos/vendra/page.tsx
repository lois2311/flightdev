import Image from 'next/image';
import JsonLd from '@/components/site/JsonLd';
import Scene, { BrandPage } from '@/components/site/Scene';
import Faq from '@/components/site/Faq';
import TrackView from '@/components/site/TrackView';
import TrackSectionView from '@/components/site/TrackSectionView';
import VendraFilm from '@/components/vendra/VendraFilm';
import Day from '@/components/vendra/Day';
import RealCaja from '@/components/vendra/RealCaja';
import Features from '@/components/vendra/Features';
import Rubros from '@/components/vendra/Rubros';
import LeadSection from '@/components/leads/LeadSection';
import QuickLead from '@/components/leads/QuickLead';
import equipo from '@/content/media/vendra/equipo.webp';
import { waLink } from '@/config';
import { CATALOG, cop, PRICE_PROMISE, SHOW_PRICES } from '@/content/pricing';
import { VENDRA, getVendraConversionState } from '@/content/products';
import { breadcrumbLd, pageMetadata, softwareLd } from '@/lib/seo';

export const metadata = pageMetadata({
  title: VENDRA.seo.title, description: VENDRA.seo.description, path: VENDRA.path, absoluteTitle: true,
  image: { url: `${VENDRA.path}/opengraph-image`, alt: 'Vendra POS: vende en el piso, cobra en la caja' },
});

const [esencial] = CATALOG.vendra.plans;
const PRICE_FAQ = SHOW_PRICES && esencial.monthly ? [{
  q: '¿Cuánto cuesta Vendra?',
  a: `Desde ${cop(esencial.monthly)} al mes, más ${cop(esencial.setup!)} de instalación, con el plan ${esencial.name}: un punto de venta, vendedores y cajeros sin límite y hasta 400 facturas electrónicas al año. No sumamos IVA. Los equipos, como la impresora térmica, se compran aparte si los necesitas.`,
}] : [];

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
        screenshot: '/vendra/caja-v1/d-1-2-nequi.webp',
        startingPriceCop: VENDRA.startingPriceCop,
      })} />
      <VendraFilm />
      <Day />
      <RealCaja />
      <Features />
      <Rubros />

      <Scene tone="noche" id="planes" labelledBy="dian">
        <TrackSectionView event="pricing_view" product="vendra" label="vendra-planes-dian" />
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <h2 id="dian" className="h2">La factura sale de la misma caja.</h2>
            <p className="m-0 max-w-[48ch] text-lg leading-snug text-current/75">
              Al cobrar, Vendra emite la factura electrónica ante la DIAN con su número y CUFE. Empiezas con lo que necesitas hoy, desde una tienda pequeña hasta varios almacenes, sin pagar por volumen que no usas. En un solo mes, los negocios con Vendra han emitido más de 5.000.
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

      <section aria-labelledby="acompanamiento" data-nav-field="dark" className="scene-dark gutter relative isolate overflow-hidden bg-noche py-24 text-hueso lg:py-36">
        <Image src={equipo} alt="" fill sizes="100vw" className="-z-10 object-cover object-[72%_50%] max-lg:opacity-35" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(10_20_40/.94)_30%,rgb(10_20_40/.55)_62%,rgb(10_20_40/.12))]" />
        <div className="mx-auto max-w-[1440px]">
          <div className="flex max-w-[560px] flex-col gap-6">
            <h2 id="acompanamiento" className="h2">Hablas con el equipo que hace Vendra</h2>
            <p className="m-0 text-lg leading-snug text-current/85">
              Una persona carga contigo los productos, los puntos, los usuarios y la facturación electrónica. Después sigues hablando con la misma gente.
            </p>
            <div className="mt-2 flex flex-col gap-4">
              <QuickLead product="vendra" formName="vendra-equipo" />
              <p className="m-0 text-sm text-current/85">
                ¿Tienes 4 o más puntos de venta?{' '}
                <a href={waLink('Hola, tengo 4 o más puntos de venta y quiero hablar de Vendra POS.')} target="_blank" rel="noopener noreferrer"
                  data-track="whatsapp_click" data-track-label="whatsapp-multipunto" data-product="vendra" className="font-semibold underline underline-offset-4">
                  Habla con ventas por WhatsApp
                </a>
              </p>
              <p className="m-0 text-sm text-current/70">Foto ilustrativa.</p>
            </div>
          </div>
        </div>
      </section>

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

      <Faq items={[...PRICE_FAQ, ...VENDRA.faqs]} tone="blanco" />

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
