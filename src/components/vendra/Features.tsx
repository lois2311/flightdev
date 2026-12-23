import Image, { type StaticImageData } from 'next/image';
import cartera from '@/content/media/vendra/cartera.webp';
import medios from '@/content/media/vendra/medios.webp';
import productos from '@/content/media/vendra/productos.webp';
import conversa from '@/content/media/vendra/conversa.webp';
import recibo from '@/content/media/vendra/recibo.webp';
import { VENDRA } from '@/content/products';
import s from './features.module.css';

type Shot = { title: string; text: string; plan?: string; image: StaticImageData; alt: string; sizes: string; place: string };

const SHOTS: Shot[] = [
  {
    title: 'Sabes quién te debe y desde cuándo', text: 'Vendes a crédito desde la caja y sigues cada saldo: lo vigente, lo vencido y los abonos.', plan: 'Desde el plan Comercio',
    image: cartera, alt: 'Cartera total de $1.910.000, con $1.310.000 vigentes y $600.000 vencidos', sizes: '(max-width: 1023px) 92vw, 760px', place: s.cartera,
  },
  {
    title: 'Cada transferencia, con su entidad', text: 'Nequi, Daviplata y Bancolombia quedan separados del efectivo y del datáfono, con su valor y su número de facturas.',
    image: medios, alt: 'Medios de pago: efectivo, transferencia y datáfono, y las transferencias por entidad', sizes: '(max-width: 1023px) 80vw, 400px', place: s.medios,
  },
  {
    title: 'El inventario se mira por punto', text: 'Existencias de cada producto y sus presentaciones, reposición, mermas y movimientos.', plan: 'Desde el plan Comercio',
    image: productos, alt: 'Productos con su existencia y el precio de cada presentación', sizes: '(max-width: 1023px) 92vw, 620px', place: s.productos,
  },
  {
    title: 'WhatsApp se atiende desde Vendra', text: 'Tu equipo responde en la misma pantalla o deja que un vendedor de IA tome el pedido.', plan: 'En el plan Conversa',
    image: conversa, alt: 'Conversación de WhatsApp en la que un cliente separa dos galones de vinilo y un rodillo', sizes: '(max-width: 1023px) 92vw, 760px', place: s.conversa,
  },
];
const REST = ['Sigue vendiendo sin internet', 'Cada rol ve lo suyo', 'Varios puntos de venta', 'Caja pensada para teclado', 'Impresión térmica y PDF']
  .map(title => VENDRA.features.find(f => f.title === title)!);

/** What the product does after the sale, told with cut-outs of its own screens. */
export default function Features() {
  return (
    <section id="funciones" aria-labelledby="fun-t" data-nav-field="light" className="scene-light gutter scroll-mt-20 overflow-clip bg-white py-24 text-vuelo lg:py-36">
      <div className="mx-auto max-w-[1320px]">
        <h2 id="fun-t" className="h2 max-w-[17ch]">Lo que Vendra sabe después de cada venta</h2>
        <div className={s.table}>
          {SHOTS.map(f => (
            <article key={f.title} className={`${s.shot} ${f.place}`}>
              <div className={s.words}>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                {f.plan && <p className={s.plan}>{f.plan}</p>}
              </div>
              <Image src={f.image} alt={f.alt} sizes={f.sizes} className={s.cut} />
            </article>
          ))}
        </div>
        <div className={s.rest}>
          <div className={s.roll}><Image src={recibo} alt="Recibo impreso de Vendra por una venta de $25.000" sizes="300px" /></div>
          <dl>
            {REST.map(f => <div key={f.title}><dt>{f.title}</dt><dd>{f.text}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}
