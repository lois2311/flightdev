import Link from 'next/link';
import MorphMark from './MorphMark';
import FooterRange from './FooterRange';
import CookiePreferencesButton from './CookiePreferencesButton';
import { BUSINESS, SOCIAL_PROFILES, waLink } from '@/config';
import { hasConsentTracking } from '@/lib/analytics';

const COLUMNS = [
  { title: 'Productos', links: [['/productos/vendra', 'Vendra POS'], ['/productos/vendra/tiendas', 'POS para tiendas'], ['/productos/vendra/ferreterias', 'POS para ferreterías'], ['/productos/nexo', 'Nexo (Taller y Flotas)'], ['/productos', 'Todos los productos']] },
  { title: 'Servicios', links: [['/servicios/desarrollo-software', 'Desarrollo de software'], ['/servicios/automatizacion', 'Automatización e integraciones']] },
  { title: 'Empresa', links: [['/nosotros', 'Nosotros'], ['/casos-de-exito', 'Casos de éxito'], ['/blog', 'Blog'], ['/contacto', 'Contacto']] },
] as const;

/** FlightDev signs every page: daylight field, the plane, and the name set as large as the page allows. */
export default function SiteFooter() {
  return (
    <footer data-brand="flightdev" data-nav-label="FlightDev" data-nav-field="light" className="scene-light overflow-hidden bg-nube pt-24 text-vuelo">
      <div className="gutter mx-auto flex max-w-[1440px] flex-col gap-16 [box-sizing:content-box]">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-5">
            <MorphMark brand="flightdev" fold="#0C2340" size={40} />
            <p className="m-0 max-w-sm text-lg leading-snug text-vuelo/75">
              Estudio de software de {BUSINESS.locality}, {BUSINESS.region}, {BUSINESS.countryName}. Hacemos Vendra POS, Nexo para talleres y flotas, y software para empresas en el Eje Cafetero y Colombia.
            </p>
            <address className="flex flex-col gap-2 not-italic text-sm text-vuelo/80">
              {BUSINESS.streetAddress && (
                <span>{BUSINESS.streetAddress}, {BUSINESS.locality}, {BUSINESS.region}, {BUSINESS.countryName}</span>
              )}
              <a href={`mailto:${BUSINESS.email}`} data-track="contact_click" data-track-label="footer-email"
                className="w-fit font-semibold text-enlace underline-offset-4 hover:underline">
                {BUSINESS.email}
              </a>
              {(BUSINESS.phoneE164 || BUSINESS.whatsappNumber) && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  {BUSINESS.phoneE164 && (
                    <a href={`tel:${BUSINESS.phoneE164}`} data-track="contact_click" data-track-label="footer-phone"
                      className="w-fit font-semibold text-vuelo underline-offset-4 hover:underline">
                      {BUSINESS.phoneDisplay}
                    </a>
                  )}
                  {BUSINESS.whatsappNumber && (
                    <a href={waLink('Hola, vengo de la página de FlightDev y quiero información sobre Vendra POS.')} target="_blank" rel="noopener noreferrer"
                      data-track="whatsapp_click" data-track-label="footer-whatsapp"
                      className="w-fit font-semibold text-enlace underline-offset-4 hover:underline">
                      WhatsApp de ventas
                    </a>
                  )}
                </div>
              )}
            </address>
            {SOCIAL_PROFILES.length > 0 && (
              <ul aria-label="Perfiles oficiales" className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-sm">
                {SOCIAL_PROFILES.map(p => (
                  <li key={p.url}>
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-vuelo/75 underline-offset-4 hover:text-vuelo hover:underline">
                      {p.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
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
          <span>© {new Date().getFullYear()} {BUSINESS.name} · {BUSINESS.locality}, {BUSINESS.region}, {BUSINESS.countryName}</span>
          <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
            <li><Link href="/privacidad" className="hover:text-vuelo">Política de privacidad</Link></li>
            <li><Link href="/politica-de-cookies" className="hover:text-vuelo">Cookies</Link></li>
            <li><Link href="/terminos" className="hover:text-vuelo">Términos</Link></li>
            <li><Link href="/eliminar-datos" className="hover:text-vuelo">Eliminar datos</Link></li>
            {hasConsentTracking() && <li><CookiePreferencesButton /></li>}
          </ul>
        </div>
      </div>
      <FooterRange />
    </footer>
  );
}
