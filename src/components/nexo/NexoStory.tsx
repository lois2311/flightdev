import type { CSSProperties } from 'react';
import Image from 'next/image';
import recepcion from '@/content/media/nexo/recepcion.webp';
import fotos from '@/content/media/nexo/fotos.webp';
import danos from '@/content/media/nexo/danos.webp';
import aprueba from '@/content/media/nexo/aprueba.webp';
import elevador from '@/content/media/nexo/elevador.webp';
import oficina from '@/content/media/nexo/oficina.webp';
import oficinaCerca from '@/content/media/nexo/oficina-cerca.webp';
import tableroCerca from '@/content/media/nexo/tablero-cerca.webp';
import ordenes from '@/content/media/nexo/ordenes.webp';
import trabajos from '@/content/media/nexo/trabajos.webp';
import citas from '@/content/media/nexo/citas.webp';
import crm from '@/content/media/nexo/crm.webp';
import inventario from '@/content/media/nexo/inventario.webp';
import flota from '@/content/media/nexo/flota.webp';
import llaves from '@/content/media/nexo/llaves.webp';
import { NEXO } from '@/content/products';
import Approval from './Approval';
import { camera, type Box } from './camera';
import s from './story.module.css';

const text = (title: string) => NEXO.tallerModules.find(m => m.title === title)!.text;

/** The arrival: a workshop photo with the real tablet screen, then that same record up close. */
export function Reception() {
  return (
    <section id="recorrido" aria-labelledby="recorrido-t" className="scene-light bg-nube text-vuelo">
      <div className={s.arrival} data-nav-field="dark">
        <Image src={recepcion} alt="En la bahía del taller, una tablet muestra las fotos y los daños del carro azul que acaba de llegar" sizes="(max-aspect-ratio: 1/1) 180vw, 100vw" placeholder="blur" />
        <div className={s.arrivalCopy}>
          <h2 id="recorrido-t">Recibe el carro con pruebas, delante del cliente</h2>
          <p>La tablet pide cada foto en orden. Al final, el estado del carro queda sellado y el cliente lo ve en su enlace.</p>
        </div>
      </div>
      <div className={`${s.record} gutter`}>
        <figure>
          <Image src={fotos} alt="Diez fotos guiadas del carro: frentes, costados, tablero y placa, con tres daños encerrados" sizes="(max-width: 1023px) 92vw, 640px" />
          <figcaption><strong>Diez fotos, siempre las mismas.</strong> Los daños se encierran sobre la imagen.</figcaption>
        </figure>
        <figure>
          <Image src={danos} alt="Mapa del carro con un rayón, un golpe y una abolladura ubicados" sizes="(max-width: 1023px) 92vw, 640px" />
          <figcaption><strong>Un mapa con cada golpe.</strong> Tipo, gravedad y una nota, para comparar al entregar.</figcaption>
        </figure>
        <p className={s.note}>Escenas ilustrativas. Las pantallas son las de Nexo, con datos de ejemplo.</p>
      </div>
    </section>
  );
}

/** The customer's side: a person with the quote on the phone, and the same quote to try. */
export function CustomerApproval() {
  return (
    <section id="aprobacion" aria-labelledby="aprobacion-t" data-nav-field="light" className={`${s.approval} scene-light scroll-mt-10 bg-white text-vuelo`}>
      <div className={s.customer}>
        <Image src={aprueba} alt="Una persona revisa en su celular la cotización del taller" sizes="(max-width: 1023px) 100vw, 46vw" />
      </div>
      <div className={s.try}>
        <div className={s.tryCopy}>
          <h2 id="aprobacion-t" className="h2">Responde como si fueras el cliente</h2>
          <p>Esta es la cotización que recibe por enlace. Puede autorizar los frenos hoy y dejar el balanceo para después: el total se ajusta solo.</p>
        </div>
        <Approval />
      </div>
    </section>
  );
}

/** The approved job, being done. */
export function Work() {
  return (
    <section aria-labelledby="trabajo-t" data-nav-field="dark" className={`${s.arrival} ${s.work}`}>
      <Image src={elevador} alt="Un mecánico revisa el freno delantero de un carro azul en el elevador" sizes="(max-aspect-ratio: 1/1) 180vw, 100vw" placeholder="blur" />
      <div className={s.arrivalCopy}>
        <h2 id="trabajo-t">El mecánico empieza solo con lo aprobado</h2>
        <p>Cada trabajo pide su foto de antes y de después. Lo que el cliente no autorizó queda registrado como rechazado.</p>
      </div>
    </section>
  );
}

/** The office monitor: the scroll walks up to it until the board fills the window. CSS only; without it, photo and board stack. */
export function Board() {
  return (
    <section id="tablero" aria-labelledby="tablero-t" data-nav-field="dark" className="scene-dark bg-nexo-noche text-hueso">
      <div className={s.walk}>
        <div className={s.stage}>
          <div className={s.boardCopy}>
            <h2 id="tablero-t" className="h2">El taller completo en una pantalla</h2>
            <p>Seis carros, cada uno en su etapa. El tablero avisa cuáles esperan al cliente y cuáles llevan más de un día quietos.</p>
          </div>
          <div className={s.room}>
            <Image src={oficina} alt="La oficina del taller, con el tablero de órdenes abierto en el monitor" sizes="(max-width: 1023px) 100vw, 120vw" />
            <Image src={oficinaCerca} alt="Tablero de órdenes de Nexo: recepción, diagnóstico, cotización, aprobación, reparación y entrega" sizes="100vw" className={s.board} />
            <Image src={tableroCerca} alt="Las columnas de aprobación y reparación del tablero" sizes="92vw" className={s.boardNear} />
          </div>
        </div>
      </div>
    </section>
  );
}

// In the order a job lives them. `lit`: what the text talks about, in fractions of the capture. `near`: the same on a phone.
const MODULES: { title: string; image: typeof citas; alt: string; lit: Box; near: Box }[] = [
  {
    title: 'Agenda y citas', image: citas, alt: 'Agenda de un miércoles con citas confirmadas y puestos libres por hora',
    lit: [.012, .43, .976, .262], near: [.09, .44, .44, .2],
  },
  {
    title: 'Órdenes de trabajo por etapas', image: ordenes, alt: 'Seis órdenes agrupadas por etapa, con su placa, cliente y vehículo',
    lit: [.008, .695, .55, .12], near: [.008, .695, .33, .12],
  },
  {
    title: 'Inventario y catálogo', image: inventario, alt: 'Repuestos con precio, unidades disponibles y apartadas',
    lit: [.01, .74, .385, .232], near: [.01, .74, .19, .232],
  },
  {
    title: 'Factura electrónica DIAN y cartera', image: trabajos, alt: 'Trabajos aprobados de una orden, con impuestos y total de $497.420, listos para facturar',
    lit: [.6, .742, .385, .19], near: [.6, .742, .385, .19],
  },
  {
    title: 'CRM, WhatsApp y recordatorios', image: crm, alt: 'Embudo de cotizaciones: nuevas, enviadas, en seguimiento y aprobadas',
    lit: [.529, .035, .247, .538], near: [.529, .035, .247, .538],
  },
];

const cq = (n: number) => `${(n * 100).toFixed(3)}cqw`;

/** The camera of each frame shape, as custom properties: story.module.css picks one and moves it with the scroll. */
function moves({ image, lit, near }: (typeof MODULES)[number]) {
  const [ratio, wide, tall] = [image.width / image.height, 3 / 2, 6 / 5];
  const a = camera(ratio, wide, lit, image.width / 800);
  const b = camera(ratio, tall, near, 4);
  return {
    '--w': a.wide, '--z': a.zoom, '--x': cq(a.x), '--y': cq(a.y),
    '--nw': b.wide, '--nz': b.zoom, '--nx': cq(b.x), '--ny': cq(b.y),
  } as CSSProperties;
}

/**
 * The screen stays while the text goes by; each step slides its capture over the last one and walks up to the part it
 * names. Behaviour from 21st.dev's "Feature spotlight" (@xevrion), done with CSS timelines: no script, and without them
 * every step keeps its own capture beside it.
 */
export function Modules() {
  return (
    <section id="modulos" aria-labelledby="modulos-t" data-nav-field="light" className="scene-light gutter scroll-mt-16 bg-nube py-24 text-vuelo lg:py-32">
      <div className="mx-auto max-w-[1560px]">
        <div className={s.modulesHead}>
          <h2 id="modulos-t" className="h2 max-w-[18ch]">Lo que pasa detrás de cada orden</h2>
          <p>Síguela desde que el cliente aparta el cupo hasta que le toca volver.</p>
        </div>
        <ol className={s.modules}>
          {MODULES.map((m, i) => (
            <li key={m.title} className={s.module} style={{ '--step': `--modulo-${i + 1}`, '--row': i + 1 } as CSSProperties}>
              <div className={s.step}>
                <h3>{m.title}</h3>
                <p>{text(m.title)}</p>
              </div>
              <div className={s.screen}>
                <div className={s.shot} style={moves(m)}>
                  <Image src={m.image} alt={m.alt} sizes="(max-width: 1023px) 300vw, 110vw" />
                  <span aria-hidden="true" style={{ left: `${m.lit[0] * 100}%`, top: `${m.lit[1] * 100}%`, width: `${m.lit[2] * 100}%`, height: `${m.lit[3] * 100}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ol>
        <p className={s.also}><strong>Historial por placa.</strong> {text('Historial por placa')}</p>
      </div>
    </section>
  );
}

/** FleetTrack has no captures here: a photo and what it does, in words. */
export function Fleet() {
  return (
    <section aria-labelledby="flota-t" data-nav-field="dark" className={`${s.fleet} scene-dark bg-nexo-noche text-hueso`}>
      <div className={s.vans}>
        <Image src={flota} alt="" sizes="100vw" />
        <div className="gutter mx-auto w-full max-w-[1440px]">
          <h2 id="flota-t" className="h2 max-w-[14ch]">Tu flota, carro por carro</h2>
          <p>FleetTrack es el módulo de Nexo para empresas con vehículos propios. El conductor abre turno en su celular y tú ves cuánto produce y cuánto cuesta cada uno.</p>
        </div>
      </div>
      <dl className="gutter mx-auto max-w-[1440px]">
        {NEXO.fleetModules.map(m => <div key={m.title}><dt>{m.title}</dt><dd>{m.text}</dd></div>)}
      </dl>
    </section>
  );
}

export function Problems() {
  return (
    <section aria-labelledby="problemas-t" data-nav-field="light" className={`${s.problems} scene-light bg-white text-vuelo`}>
      <Image src={llaves} alt="" sizes="(max-width: 1023px) 100vw, 42vw" />
      <div>
        <h2 id="problemas-t" className="h2">Si tu taller funciona por chat, esto te suena</h2>
        <ul>{NEXO.problems.map(p => <li key={p}>{p}</li>)}</ul>
      </div>
    </section>
  );
}
