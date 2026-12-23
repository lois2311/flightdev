import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/site/JsonLd';
import Scene, { BrandPage } from '@/components/site/Scene';
import TrackView from '@/components/site/TrackView';
import QuickLead from '@/components/leads/QuickLead';
import LeadSection from '@/components/leads/LeadSection';
import SegmentLinks from '@/components/vendra/SegmentLinks';
import { VENDRA } from '@/content/products';
import { VENDRA_SEGMENTS, segmentBySlug, segmentPath } from '@/content/vendra-segments';
import { breadcrumbLd, pageMetadata, webPageAboutSoftwareLd } from '@/lib/seo';

type Props = { params: Promise<{ rubro: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => VENDRA_SEGMENTS.map(s => ({ rubro: s.slug }));

export async function generateMetadata({ params }: Props) {
  const s = segmentBySlug((await params).rubro);
  if (!s) return {};
  return pageMetadata({
    title: s.seo.title, description: s.seo.description, path: segmentPath(s.slug), absoluteTitle: true,
    image: { url: `${VENDRA.path}/opengraph-image`, alt: 'Vendra POS: vende en el piso, cobra en la caja' },
  });
}

// One landing per business type (Square / Siigo pattern): the same selling flow, told through that business's day.
export default async function VendraSegmentPage({ params }: Props) {
  const s = segmentBySlug((await params).rubro);
  if (!s) notFound();
  const path = segmentPath(s.slug);
  const form = `vendra-${s.slug}`;

  return (
    <BrandPage brand="vendra" label="Vendra POS">
      <TrackView product="vendra" />
      <JsonLd data={[
        breadcrumbLd([{ name: 'Inicio', path: '/' }, { name: 'Productos', path: '/productos' }, { name: VENDRA.name, path: VENDRA.path }, { name: s.label, path }]),
        webPageAboutSoftwareLd({ name: s.seo.title, description: s.seo.description, path, softwarePath: VENDRA.path }),
      ]} />

      <Scene tone="voltaje" labelledBy="rubro-t" pad="pb-16 pt-32 lg:pb-24 lg:pt-44">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <h1 id="rubro-t" className="m-0 font-grotesk font-semibold tracking-[-.04em] [text-wrap:balance]">
              <span className="block text-[clamp(2.6rem,6.4vw,5.6rem)] leading-[.92]">{s.h1}</span>
              <span className="mt-4 block text-[clamp(1.4rem,2.6vw,2.2rem)] leading-[1.1] tracking-[-.02em]">{s.flow}</span>
            </h1>
            <p className="m-0 max-w-[48ch] text-lg leading-snug [text-wrap:pretty]">{s.intro}</p>
          </div>
          <div className="lg:col-span-5">
            <QuickLead product="vendra" formName={`${form}-hero`} />
          </div>
        </div>
      </Scene>

      <Scene tone="nube" labelledBy="situaciones">
        <h2 id="situaciones" className="h2 max-w-[16ch]">Así se ve en {s.yours}.</h2>
        <ol className="m-0 mt-12 flex list-none flex-col border-t border-current/15 p-0 lg:mt-16">
          {s.situations.map((x, i) => (
            <li key={x.title} className="grid gap-4 border-b border-current/15 py-8 md:grid-cols-12 md:gap-8 lg:py-10">
              <span aria-hidden="true" className="font-code text-sm tabular-nums text-current/60 md:col-span-1 md:pt-2">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="m-0 font-grotesk text-2xl font-semibold leading-tight tracking-[-.02em] md:col-span-5 lg:text-3xl">{x.title}</h3>
              <div className="flex flex-col gap-3 md:col-span-6 lg:col-span-5 lg:col-start-8">
                <p className="m-0 text-lg leading-snug text-current/80 [text-wrap:pretty]">{x.text}</p>
                <p className="m-0 font-code text-xs text-current/60">Función: {x.feature}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-wrap gap-3">
          <a href="#demo" data-track="product_cta_click" data-track-label={`vendra-${s.slug}-demo`} data-product="vendra"
            className="btn btn-primary">
            Pedir demo para {s.yours}
          </a>
          <Link href={`${VENDRA.path}#planes`} data-track="product_cta_click" data-track-label={`vendra-${s.slug}-planes`} data-product="vendra"
            className="btn btn-secondary">
            Consultar planes y facturación DIAN
          </Link>
          <Link href={VENDRA.path} data-track="product_cta_click" data-track-label={`vendra-${s.slug}-completo`} data-product="vendra"
            className="btn btn-secondary">
            Ver cómo funciona Vendra completo
          </Link>
        </div>
      </Scene>

      <SegmentLinks current={s.slug} title="Otros tipos de negocio." />

      <LeadSection
        title={`Pide una demo de Vendra para ${s.yours}`}
        text="Te mostramos una venta completa, del piso a la caja, con productos parecidos a los de tu negocio."
        points={['Demostración en línea de 30 minutos', 'Revisamos tu forma de vender y cobrar', 'Te decimos con claridad si Vendra encaja o no']}
        product="vendra"
        formName={form}
      />
    </BrandPage>
  );
}
