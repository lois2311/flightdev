import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { AUTOMATION, SOFTWARE } from '@/content/services';
import MorphMark from '@/components/site/MorphMark';
import s from './below.module.css';

const WORK = [
  { href: SOFTWARE.path, title: 'Desarrollo de software', text: 'Sistemas internos, portales y plataformas SaaS.' },
  { href: AUTOMATION.path, title: 'Automatización e integraciones', text: 'Conectamos tus herramientas y automatizamos tareas repetitivas.' },
  { href: '/nosotros', title: 'Nosotros', text: 'Un equipo en Manizales que opera lo que construye.' },
];

/** For the visitor whose operation fits no product: the studio that made them. */
export default function FlightDevScene() {
  return (
    <section id="empresa" aria-labelledby="fd-t" data-nav-field="light" className="overflow-clip bg-nube text-vuelo scene-light">
      <div className="gutter mx-auto grid max-w-[1440px] gap-12 pt-24 lg:grid-cols-12 lg:pt-32">
        <div className="lg:col-span-6">
          <div className={`${s.arrival} w-fit`}><MorphMark brand="flightdev" fold="#0C2340" size={132} /></div>
          <h2 id="fd-t" className="h2 mt-10">Construimos Vendra. Podemos construir lo tuyo.</h2>
          <p className="mt-6 max-w-md text-lg leading-snug text-vuelo/80 [text-wrap:pretty]">
            FlightDev es un estudio de software de Manizales. Además de Vendra, creamos productos y desarrollamos software para empresas que necesitan operar mejor.
          </p>
          <Link href="/contacto" data-track="contact_click" data-track-label="home-flightdev" className="btn mt-8 bg-[#0f57bd] text-white hover:bg-[#0c4aa3]">
            Cuéntanos tu proyecto <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <ul className="self-end lg:col-span-5 lg:col-start-8">
          {WORK.map(w => (
            <li key={w.href} className="border-t border-vuelo/15 last:border-b">
              <Link href={w.href} className="group flex items-center justify-between gap-6 py-6">
                <span>
                  <span className="block font-grotesk text-2xl font-semibold tracking-[-.02em] lg:text-3xl">{w.title}</span>
                  <span className="mt-1 block text-vuelo/70">{w.text}</span>
                </span>
                <ArrowUpRight size={26} aria-hidden="true" className="shrink-0 text-(--accent) transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
