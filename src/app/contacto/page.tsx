import PageHero from '@/components/site/PageHero';
import Scene, { BrandPage } from '@/components/site/Scene';
import LeadForm from '@/components/leads/LeadForm';
import { BUSINESS, waLink } from '@/config';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Contacto: habla con nuestro equipo',
  description: 'Solicita una demostración de Vendra POS o Nexo (Taller y FleetTrack), o cuéntanos tu proyecto de software o automatización. Te responde una persona del equipo de FlightDev.',
  path: '/contacto',
});

const NEXT = [
  ['Revisamos tu solicitud', 'Una persona del equipo lee tu mensaje; no hay respuestas automáticas genéricas.'],
  ['Te escribimos', 'Coordinamos una llamada o una demostración según lo que necesites.'],
  ['Recomendación concreta', 'Te decimos qué producto o servicio encaja, o si no conviene construir nada.'],
];

export default function ContactPage() {
  return (
    <BrandPage label="Contacto">
      <PageHero
        crumbs={[{ name: 'Contacto', path: '/contacto' }]}
        title={<>Habla con nuestro equipo.</>}
        lead="Cuéntanos qué necesitas. Si te interesa un producto, coordinamos una demostración; si es un proyecto, empezamos por entender el problema."
      />
      <Scene tone="noche" label="Formulario de contacto">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7"><LeadForm formName="contacto" /></div>
          <aside className="flex flex-col gap-10 lg:col-span-4 lg:col-start-9 lg:pt-4">
            <div className="flex flex-col gap-6">
              <h2 className="m-0 font-grotesk text-3xl font-semibold tracking-[-.03em]">Qué pasa después</h2>
              <ol className="m-0 flex list-none flex-col gap-6 p-0">
                {NEXT.map(([t, d], i) => (
                  <li key={t} className="flex gap-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-current/25 font-code text-sm tabular-nums text-(--accent)">{i + 1}</span>
                    <div className="flex flex-col gap-1"><span className="font-semibold">{t}</span><span className="leading-snug text-current/70">{d}</span></div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex flex-col gap-2.5 border-t border-current/20 pt-6">
              <span className="eyebrow">Contacto directo</span>
              <a href={`mailto:${BUSINESS.email}`} data-track="contact_click" data-track-label="contacto-email" className="w-fit font-semibold text-(--accent) underline-offset-4 hover:underline">{BUSINESS.email}</a>
              {BUSINESS.phoneE164 && (
                <a href={`tel:${BUSINESS.phoneE164}`} data-track="contact_click" data-track-label="contacto-phone" className="w-fit font-semibold text-current underline-offset-4 hover:underline">{BUSINESS.phoneDisplay}</a>
              )}
              {BUSINESS.whatsappNumber && (
                <a href={waLink('Hola, vengo de la página de contacto de FlightDev y quiero hablar con el equipo.')} target="_blank" rel="noopener noreferrer"
                  data-track="whatsapp_click" data-track-label="contacto-whatsapp" className="w-fit font-semibold text-(--accent) underline-offset-4 hover:underline">
                  Escribir por WhatsApp
                </a>
              )}
              <span className="text-sm text-current/70">
                {BUSINESS.streetAddress ? `${BUSINESS.streetAddress}, ` : ''}{BUSINESS.locality}, {BUSINESS.region}, {BUSINESS.countryName}. Atendemos comercios en el Eje Cafetero y toda Colombia.
              </span>
            </div>
          </aside>
        </div>
      </Scene>
    </BrandPage>
  );
}
