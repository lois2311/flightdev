import Image from 'next/image';
import JsonLd from '@/components/site/JsonLd';
import PageHero from '@/components/site/PageHero';
import Scene, { BrandPage } from '@/components/site/Scene';
import Faq from '@/components/site/Faq';
import TrackView from '@/components/site/TrackView';
import Cta from '@/components/ui/Cta';
import FleetSchema from '@/components/fleettrack/FleetSchema';
import LeadSection from '@/components/leads/LeadSection';
import { FLEETTRACK } from '@/content/products';
import fleetPanel from '@/content/media/fleettrack-command-center.webp';
import { pageMetadata, softwareLd } from '@/lib/seo';

export const metadata = pageMetadata({ title: FLEETTRACK.seo.title, description: FLEETTRACK.seo.description, path: FLEETTRACK.path });

const CHANGES = [
  ['Decisiones cada semana', 'Con ingresos y gastos por turno sabes qué vehículos y conductores rinden sin esperar al cierre del mes.'],
  ['Menos vencimientos por sorpresa', 'Documentos y mantenimientos quedan registrados por vehículo, con su historial en un solo lugar.'],
  ['Servicios con trazabilidad', 'Cada servicio queda asignado a un conductor y tu cliente consulta su estado desde un enlace.'],
];

export default function FleetTrackPage() {
  return (
    <BrandPage label="FleetTrack Pro">
      <TrackView product="fleettrack" />
      <JsonLd data={softwareLd({ name: FLEETTRACK.name, description: FLEETTRACK.seo.description, path: FLEETTRACK.path, category: 'BusinessApplication' })} />
      <PageHero
        crumbs={[{ name: 'Productos', path: '/productos' }, { name: 'FleetTrack Pro', path: FLEETTRACK.path }]}
        eyebrow="FleetTrack Pro"
        title={<>Software de gestión de flotas para empresas de transporte.</>}
        lead="Vehículos, conductores, turnos, ingresos, gastos, mantenimiento y servicios en una sola plataforma. Tú operas desde el panel; tus conductores, desde el celular."
        actions={<>
          <Cta href="#demo" label="Pedir una demo" track="click_demo" product="fleettrack" />
          <Cta href="#modulos" label="Ver los módulos" variant="secondary" />
        </>}
      />

      <Scene tone="nube" pad="pb-24 lg:pb-32" label="Panel de FleetTrack Pro">
        <figure className="m-0 flex flex-col gap-4">
          <div className="overflow-hidden rounded-[28px] bg-noche p-2.5 shadow-[0_60px_120px_-50px_rgba(10,20,40,.55)] sm:p-3.5">
            <Image src={fleetPanel} alt="Panel de control de FleetTrack Pro con el estado de la flota" sizes="(min-width: 1440px) 1312px, 92vw" className="h-auto w-full rounded-[18px]" />
          </div>
          <figcaption className="font-code text-xs text-current/60">Panel de control de FleetTrack Pro.</figcaption>
        </figure>
      </Scene>

      <Scene tone="blanco" labelledBy="problemas-flota">
        <div className="grid gap-12 lg:grid-cols-12">
          <h2 id="problemas-flota" className="h2 lg:col-span-5">Si tu flota se administra por chat, esto te suena.</h2>
          <ul className="m-0 flex list-none flex-col border-t border-current/15 p-0 lg:col-span-7">
            {FLEETTRACK.problems.map(p => <li key={p} className="border-b border-current/15 py-6 text-xl leading-snug">{p}</li>)}
          </ul>
        </div>
      </Scene>

      <Scene tone="noche" labelledBy="usuarios">
        <div className="flex max-w-3xl flex-col gap-6">
          <h2 id="usuarios" className="h2">Lo que ve cada persona.</h2>
          <p className="m-0 text-lg leading-snug text-current/75">El administrador controla la operación, el conductor ejecuta y tu cliente consulta su servicio.</p>
        </div>
        <div className="mt-14"><FleetSchema /></div>
      </Scene>

      <Scene tone="nube" id="modulos" labelledBy="modulos-title">
        <h2 id="modulos-title" className="h2">Módulos.</h2>
        <dl className="m-0 mt-14 grid gap-px overflow-hidden rounded-3xl border border-current/10 bg-current/10 md:grid-cols-2 lg:grid-cols-4">
          {FLEETTRACK.modules.map(m => (
            <div key={m.title} className="flex flex-col gap-3 bg-nube p-8">
              <dt className="font-grotesk text-xl font-semibold tracking-[-.02em]">{m.title}</dt>
              <dd className="m-0 leading-snug text-current/75">{m.text}</dd>
            </div>
          ))}
        </dl>
      </Scene>

      <Scene tone="blanco" labelledBy="beneficios">
        <div className="grid gap-12 lg:grid-cols-12">
          <h2 id="beneficios" className="h2 lg:col-span-5">Qué cambia en la operación.</h2>
          <dl className="m-0 border-t border-current/15 lg:col-span-7">
            {CHANGES.map(([t, d]) => (
              <div key={t} className="grid gap-3 border-b border-current/15 py-7 sm:grid-cols-2 sm:gap-10">
                <dt className="font-grotesk text-2xl font-semibold leading-tight tracking-[-.02em]">{t}</dt>
                <dd className="m-0 text-lg leading-snug text-current/75">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Scene>

      <Faq items={FLEETTRACK.faqs} tone="nube" />

      <LeadSection
        title="Pide una demo de FleetTrack Pro"
        text="Te mostramos la plataforma con un escenario parecido a tu flota y revisamos qué módulos necesitas primero."
        points={['Demostración en línea de 30 minutos', 'Recorrido del panel y de la app del conductor', 'Recomendación de por dónde empezar']}
        product="fleettrack"
        formName="fleettrack"
      />
    </BrandPage>
  );
}
