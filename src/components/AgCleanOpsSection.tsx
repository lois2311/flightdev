import Image, { type StaticImageData } from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import Scene from './site/Scene';
import CaseCarousel, { type CaseCover } from './cases/CaseCarousel';
import shotHome from '@/content/media/agcleanops-home.webp';
import shotBook from '@/content/media/agcleanops-reserva.webp';
import shotServices from '@/content/media/agcleanops-servicios.webp';
import shotMobileHome from '@/content/media/agcleanops-movil-home.webp';
import shotMobileBook from '@/content/media/agcleanops-movil-reserva.webp';

// Captured from the live site (cleaningserviceag.com, nov 2026). Recapture when the client's site changes.
const SITE = 'https://www.cleaningserviceag.com';
const FACTS = [
  ['Cliente', 'AG Cleaning Service, norte de Texas (EE. UU.)'],
  ['Estado', 'En producción'],
  ['Alcance', 'Sitio, cotizador y reservas con pago'],
  ['Stack', 'Next.js 16, Supabase y Postgres, Stripe'],
  ['Idiomas', 'Inglés y español'],
] as const;

const CAPTURES = [
  { image: shotHome, alt: 'Portada de AG Cleaning Service: The Elite Standard of Clean, con el cotizador por código postal y el equipo de limpieza' },
  { image: shotMobileBook, alt: 'Reserva en el celular con el total de 350 dólares fijo abajo' },
  { image: shotMobileHome, alt: 'Portada de AG Cleaning Service en el celular, con el campo de código postal' },
  { image: shotBook, alt: 'Paso de inmueble en la reserva: cuatro habitaciones, dos baños y el resumen de precio en 350 dólares' },
  { image: shotServices, alt: 'Página de servicios de AG Cleaning Service con la limpieza estándar y lo que incluye' },
] as const satisfies readonly CaseCover[];
const [home, mobileBooking, mobileQuote, booking, services] = CAPTURES;

const CHAPTERS = [
  {
    title: 'Precio en un minuto con el código postal.',
    text: 'La portada pide un solo dato. Con el código postal confirma que la casa está en la zona de servicio (Celina, Prosper, Pilot Point, Aubrey, Frisco o Plano) y entrega un rango de precio sin crear cuenta.',
    shot: <Phone src={mobileQuote.image} alt={mobileQuote.alt} className="mx-auto w-[min(72%,300px)]" />,
  },
  {
    title: 'Reserva en seis pasos, con el precio en vivo.',
    text: 'Servicio, inmueble, adicionales, agenda, datos y pago. Cada habitación o baño que sumas recalcula el total al lado del formulario, y el pago se cobra con Stripe al final.',
    shot: <Browser src={booking.image} path="/book" alt={booking.alt} />,
  },
  {
    title: 'Servicios con lo que incluyen, en inglés y en español.',
    text: 'Limpieza estándar, profunda y de mudanza, cada una con su duración, su precio desde y la lista de tareas. Todo el sitio cambia de idioma con un botón.',
    shot: <Browser src={services.image} path="/services" alt={services.alt} />,
  },
];

function Browser({ src, path, alt, sizes = '(min-width: 1024px) 760px, 92vw' }: {
  src: StaticImageData; path: string; alt: string; sizes?: string;
}) {
  return (
    <div className="overflow-hidden rounded-[20px] bg-[#0f1c33] shadow-[0_50px_100px_-40px_rgba(4,10,24,.75)] ring-1 ring-white/10">
      <div aria-hidden="true" className="flex h-10 items-center px-4">
        <span className="mx-auto w-[min(100%,340px)] truncate rounded-full bg-white/[.07] px-4 py-1 text-center font-code text-[11px] text-hueso/60">cleaningserviceag.com{path}</span>
      </div>
      <Image src={src} alt={alt} sizes={sizes} placeholder="blur" className="block h-auto w-full" />
    </div>
  );
}

function Phone({ src, alt, className = '' }: { src: StaticImageData; alt: string; className?: string }) {
  return (
    <div className={`rounded-[38px] bg-[#050c18] p-2 shadow-[0_40px_80px_-30px_rgba(4,10,24,.8)] ring-1 ring-white/15 ${className}`}>
      <Image src={src} alt={alt} sizes="300px" placeholder="blur" className="block h-auto w-full rounded-[30px]" />
    </div>
  );
}

/** The AG Cleaning Service case. Short on the home; with `detailed`, the case page adds what each screen does. */
export default function AgCleanOpsSection({ detailed = false }: { detailed?: boolean }) {
  return (
    <>
      <Scene tone="noche" id="ag-clean-ops" labelledBy="ag-t" className="overflow-hidden">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <h2 id="ag-t" className="h2">Reservas de limpieza en Texas, cotizadas en un minuto.</h2>
            <p className="m-0 max-w-[60ch] text-lg leading-snug text-hueso/75 [text-wrap:pretty]">
              Diseñamos y programamos el sitio de <b className="font-semibold text-hueso">AG Cleaning Service</b>, una empresa de aseo residencial y comercial del norte de Texas. El cliente escribe su código postal y recibe un rango de precio; si decide reservar, elige servicio, fecha y paga en línea.
            </p>
            <a href={SITE} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-2 font-semibold text-(--accent) underline-offset-4 hover:underline">
              Visitar cleaningserviceag.com <ArrowUpRight size={18} aria-hidden="true" /><span className="sr-only"> (abre en una nueva pestaña)</span>
            </a>
          </div>
          <dl className="m-0 self-end border-t border-white/15 lg:col-span-4 lg:col-start-9">
            {FACTS.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[88px_minmax(0,1fr)] gap-4 border-b border-white/15 py-3.5">
                <dt className="font-code text-xs uppercase tracking-[.1em] text-hueso/55">{k}</dt><dd className="m-0 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {detailed ? (
          <figure className="m-0 mt-16">
            <CaseCarousel covers={CAPTURES} />
            <figcaption className="mt-2 text-center font-code text-xs text-hueso/55">Capturas del sitio en producción, en escritorio y celular.</figcaption>
          </figure>
        ) : (
          <figure className="relative m-0 mt-16 pb-[14%] sm:pb-[8%]">
            <div className="w-full lg:w-[86%]">
              <Browser src={home.image} path="/" sizes="(min-width: 1440px) 1130px, (min-width: 1024px) 80vw, 92vw" alt={home.alt} />
            </div>
            <Phone src={mobileBooking.image} alt={mobileBooking.alt}
              className="absolute bottom-0 right-0 w-[30%] max-w-[300px] sm:w-[24%] lg:right-[2%] lg:w-[21%]" />
            <figcaption className="mt-6 font-code text-xs text-hueso/55 max-w-[62%]">Capturas del sitio en producción, en escritorio y celular.</figcaption>
          </figure>
        )}
      </Scene>

      {detailed && (
        <Scene tone="nube" labelledBy="ag-que">
          <h2 id="ag-que" className="h2 max-w-[16ch]">Qué hace cada pantalla.</h2>
          <div className="mt-14 flex flex-col">
            {CHAPTERS.map((c, i) => (
              <article key={c.title} className="grid items-center gap-10 border-t border-current/15 py-14 lg:grid-cols-12 lg:gap-12 lg:py-20">
                <div className={`lg:col-span-7 ${i % 2 ? 'lg:order-2 lg:col-start-6' : ''}`}>
                  <div className="rounded-[28px] bg-vuelo p-6 sm:p-10">{c.shot}</div>
                </div>
                <div className={`flex flex-col gap-4 lg:col-span-4 ${i % 2 ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-9'}`}>
                  <h3 className="m-0 font-grotesk text-[clamp(1.7rem,2.6vw,2.4rem)] font-semibold leading-[1.02] tracking-[-.03em] [text-wrap:balance]">{c.title}</h3>
                  <p className="m-0 text-lg leading-snug text-current/75 [text-wrap:pretty]">{c.text}</p>
                </div>
              </article>
            ))}
          </div>
        </Scene>
      )}
    </>
  );
}
