import JsonLd from '@/components/site/JsonLd';
import { BrandPage } from '@/components/site/Scene';
import Faq from '@/components/site/Faq';
import TrackView from '@/components/site/TrackView';
import NexoFilm from '@/components/nexo/NexoFilm';
import { Board, CustomerApproval, Fleet, Modules, Problems, Reception, Work } from '@/components/nexo/NexoStory';
import LeadSection from '@/components/leads/LeadSection';
import tablero from '@/content/media/nexo/tablero.webp';
import { NEXO } from '@/content/products';
import { breadcrumbLd, pageMetadata, softwareLd } from '@/lib/seo';

export const metadata = pageMetadata({
  title: NEXO.seo.title, description: NEXO.seo.description, path: NEXO.path, absoluteTitle: true,
  image: { url: '/nexo/og.jpg', alt: 'Una tablet con las fotos y los daños de un carro, en la bahía de un taller' },
});

export default function NexoPage() {
  return (
    <BrandPage brand="nexo" label="Nexo">
      <TrackView product="nexo" />
      <JsonLd data={breadcrumbLd([{ name: 'Inicio', path: '/' }, { name: 'Productos', path: '/productos' }, { name: NEXO.name, path: NEXO.path }])} />
      <JsonLd data={softwareLd({
        name: NEXO.name, description: NEXO.seo.description, path: NEXO.path, category: 'BusinessApplication',
        brand: 'Nexo', featureList: [...NEXO.tallerModules, ...NEXO.fleetModules].map(m => m.title), audience: NEXO.segments, screenshot: tablero.src,
      })} />

      <NexoFilm />
      <Reception />
      <CustomerApproval />
      <Work />
      <Board />
      <Modules />
      <Fleet />
      <Problems />

      <Faq id="preguntas" items={NEXO.faqs} tone="nube" />

      <LeadSection
        title="Pide una demo de Nexo"
        text="Te mostramos Nexo Taller y FleetTrack con un escenario parecido al tuyo y definimos qué módulos conviene activar primero."
        points={[
          'Demostración en línea de 30 minutos',
          'Recorrido por recepción en bahía, OT, WhatsApp y FleetTrack',
          'Plan de puesta en marcha e importación de tus datos',
        ]}
        product="fleettrack"
        formName="nexo"
      />
    </BrandPage>
  );
}
