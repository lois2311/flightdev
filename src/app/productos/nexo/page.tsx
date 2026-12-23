import JsonLd from '@/components/site/JsonLd';
import Scene, { BrandPage } from '@/components/site/Scene';
import Faq from '@/components/site/Faq';
import TrackView from '@/components/site/TrackView';
import NexoHero from '@/components/nexo/NexoHero';
import NexoWorkbench from '@/components/nexo/NexoWorkbench';
import NexoJourney from '@/components/nexo/NexoJourney';
import NexoModules from '@/components/nexo/NexoModules';
import LeadSection from '@/components/leads/LeadSection';
import { NEXO } from '@/content/products';
import { pageMetadata, softwareLd } from '@/lib/seo';

export const metadata = pageMetadata({ title: NEXO.seo.title, description: NEXO.seo.description, path: NEXO.path });

const CHANGES = [
  ['Cada vehículo, a la vista', 'Sabes en qué bahía está cada placa, qué etapa falta y quién tiene la responsabilidad en ese momento.'],
  ['Aprobaciones en minutos', 'Con fotos anotadas y cotización por WhatsApp el cliente entiende el trabajo y aprueba sin llamadas largas.'],
  ['Taller y flota en la misma cuenta', 'Los mantenimientos, repuestos y costos de tu flota quedan conectados con cada orden de trabajo y su factura DIAN.'],
];

export default function NexoPage() {
  return (
    <BrandPage brand="nexo" label="Nexo">
      <TrackView product="nexo" />
      <JsonLd data={softwareLd({ name: NEXO.name, description: NEXO.seo.description, path: NEXO.path, category: 'BusinessApplication' })} />

      <NexoHero
        heading={
          <h1 className="m-0 font-grotesk text-[clamp(2.6rem,5.8vw,4.75rem)] font-semibold leading-[.98] tracking-[-.035em] text-hueso [text-wrap:balance]">
            Del ingreso a la entrega
          </h1>
        }
      />

      <Scene tone="nexo-noche" id="tablero" pad="pb-24 pt-4 lg:pb-32" label="Tablero interactivo de Nexo">
        <NexoWorkbench />
      </Scene>

      <NexoJourney />

      <NexoModules />

      <Scene tone="nexo-noche" labelledBy="problemas-nexo">
        <div className="grid gap-12 lg:grid-cols-12">
          <h2 id="problemas-nexo" className="h2 lg:col-span-5">Si tu taller o tu flota operan por chat, esto te suena</h2>
          <ul className="m-0 flex list-none flex-col border-t border-white/10 p-0 lg:col-span-7">
            {NEXO.problems.map(p => <li key={p} className="border-b border-white/10 py-6 text-xl leading-snug text-hueso">{p}</li>)}
          </ul>
        </div>
      </Scene>

      <Scene tone="blanco" labelledBy="cambios-nexo">
        <div className="grid gap-12 lg:grid-cols-12">
          <h2 id="cambios-nexo" className="h2 lg:col-span-5">Qué cambia en tu operación</h2>
          <dl className="m-0 border-t border-[#d5deea] lg:col-span-7">
            {CHANGES.map(([t, d]) => (
              <div key={t} className="grid gap-3 border-b border-[#d5deea] py-7 sm:grid-cols-2 sm:gap-10">
                <dt className="font-grotesk text-2xl font-medium leading-tight tracking-[-.02em] text-vuelo">{t}</dt>
                <dd className="m-0 text-lg leading-snug text-vuelo/75">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Scene>

      <Faq items={NEXO.faqs} tone="nube" />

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
