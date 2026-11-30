import Link from 'next/link';
import MorphMark from './MorphMark';
import CookiePreferencesButton from './CookiePreferencesButton';
import { CONTACT_EMAIL, GA_ID } from '@/config';

const COLUMNS = [
  { title: 'Productos', links: [['/productos/vendra', 'Vendra POS'], ['/productos/fleettrack', 'FleetTrack Pro'], ['/productos', 'Todos los productos']] },
  { title: 'Servicios', links: [['/servicios/desarrollo-software', 'Desarrollo de software'], ['/servicios/automatizacion', 'Automatización e integraciones']] },
  { title: 'Empresa', links: [['/nosotros', 'Nosotros'], ['/casos-de-exito', 'Casos de éxito'], ['/blog', 'Blog'], ['/contacto', 'Contacto']] },
] as const;

/** FlightDev signs every page: daylight field, the plane, and the name set as large as the page allows. */
export default function SiteFooter() {
  return (
    <footer data-brand="flightdev" data-nav-label="FlightDev" data-nav-field="light" className="gutter scene-light overflow-hidden bg-nube pt-24 text-vuelo">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-5">
            <MorphMark brand="flightdev" fold="#0C2340" size={40} />
            <p className="m-0 max-w-sm text-lg leading-snug text-vuelo/75">Estudio de software de Manizales, Colombia. Hacemos Vendra POS y FleetTrack Pro, y software para empresas.</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="w-fit font-semibold text-enlace underline-offset-4 hover:underline">{CONTACT_EMAIL}</a>
          </div>
          <nav aria-label="Pie de página" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:col-span-7">
            {COLUMNS.map(c => (
              <div key={c.title} className="flex flex-col gap-4">
                <p className="eyebrow">{c.title}</p>
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                  {c.links.map(([href, label]) => <li key={href}><Link href={href} className="underline-offset-4 hover:underline">{label}</Link></li>)}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-vuelo/15 pt-6 text-sm text-vuelo/70">
          <span>© {new Date().getFullYear()} FlightDev · Manizales, Colombia</span>
          <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
            <li><Link href="/politica-de-privacidad" className="hover:text-vuelo">Política de privacidad</Link></li>
            <li><Link href="/politica-de-cookies" className="hover:text-vuelo">Cookies</Link></li>
            <li><Link href="/terminos" className="hover:text-vuelo">Términos</Link></li>
            {GA_ID && <li><CookiePreferencesButton /></li>}
          </ul>
        </div>
      </div>
      <p aria-hidden="true" className="mx-auto -mb-[.2em] mt-6 max-w-[1440px] select-none font-grotesk text-[clamp(5rem,21vw,19rem)] font-semibold leading-[.8] tracking-[-.06em]">flightdev</p>
    </footer>
  );
}
