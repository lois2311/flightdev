import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FleetTrackMonogram, NexoTallerLogo } from '@/components/nexo/NexoMarks';
import VendraLogo from '@/components/vendra/VendraLogo';
import { NEXO, VENDRA } from '@/content/products';
import booking from '@/content/media/agcleanops-movil-reserva.webp';
import fleet from '@/content/media/fleettrack-prioridades.webp';
import workshop from '@/content/media/nexo/diagnostico-elevador.jpeg';
import { CodeCard } from './cards';
import s from './below.module.css';

const PANELS: { id: string; logo: ReactNode; title: string; text: string; href: string; cta: string; product?: string; art: ReactNode }[] = [
  {
    id: 'vendra', logo: <span className="inline-flex rounded-lg bg-noche px-3 py-2"><VendraLogo theme="dark" size={20} /></span>, title: 'El piso vende, la caja cobra', product: VENDRA.slug,
    text: 'Punto de venta para comercios: el vendedor arma el pedido en el celular y la caja lo cobra con un código de 4 dígitos.',
    href: VENDRA.path, cta: 'Conocer Vendra', art: <CodeCard aria-hidden="true" className={s.card} />,
  },
  {
    id: 'nexo', logo: <NexoTallerLogo theme="dark" height={28} />, title: 'Del ingreso a la entrega', product: NEXO.slug,
    text: 'Recepción, órdenes de trabajo, cotizaciones y WhatsApp en una sola plataforma para talleres automotrices.',
    href: NEXO.path, cta: 'Conocer Nexo Taller', art: <Image src={workshop} alt="Un técnico revisa un carro en el elevador con la orden en su tablet" sizes="(min-width: 900px) 330px, 92vw" className={s.photo} />,
  },
  {
    id: 'ag', logo: <span className={s.name}>AG Cleaning Service</span>, title: 'Aseo en Texas, cotizado en un minuto',
    text: 'El cliente escribe su código postal, ve el precio, escoge la fecha y paga en línea. En inglés y en español.',
    href: '/casos-de-exito', cta: 'Ver el caso', art: <Image src={booking} alt="Reserva de AG Cleaning Service en el celular, con el total de 350 dólares" sizes="260px" className={s.phone} />,
  },
  {
    id: 'fleet', logo: <span className={s.name}><FleetTrackMonogram size={26} /> FleetTrack</span>, title: 'La flota, turno por turno', product: NEXO.slug,
    text: 'Vehículos, conductores, ingresos, gastos y mantenimiento, con lo que vence primero siempre a la vista.',
    href: NEXO.path, cta: 'Conocer FleetTrack', art: <Image src={fleet} alt="Avisos de FleetTrack: un cambio de aceite vencido y un SOAT que vence en 11 días" sizes="280px" className={s.phone} />,
  },
];

/**
 * The studio's work on one strip of paper that unfolds as it is read. The hinge maths live in below.module.css: only CSS, on
 * the browser's own scroll clock (21st.dev/@ajith66310/components/paper-fold-section does a fold like this with WebGL and a pin).
 */
export default function Leporello() {
  return (
    <section aria-labelledby="hecho-t" data-nav-field="dark" className={`${s.table} scene-dark`}>
      <div className={s.head}>
        <h2 id="hecho-t" className="h2">Hecho por nosotros, funcionando hoy.</h2>
        <Link href="/productos" className={s.all}>Ver productos <ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
      <div className={s.strip}>
        {PANELS.map((p, i) => (
          // --side: which way it leans. --hinge: how many folded widths its hinge sits from the middle of the strip.
          <article key={p.id} data-panel={p.id} className={s.panel} style={{ '--side': i % 2 ? -1 : 1, '--hinge': i + (i % 2) - PANELS.length / 2 } as CSSProperties}>
            <div className={s.words}>
              <div className={s.brand}>{p.logo}</div>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <Link href={p.href} data-track={p.product ? 'product_cta_click' : 'cta_click'} data-track-label={`tira-${p.id}`} data-product={p.product}>{p.cta} <ArrowUpRight size={18} aria-hidden="true" /></Link>
            </div>
            <div className={s.art}>{p.art}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
