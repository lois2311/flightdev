import Image from 'next/image';
import recepcion from '@/content/media/nexo/recepcion.webp';
import fotos from '@/content/media/nexo/fotos.webp';
import danos from '@/content/media/nexo/danos.webp';
import aprueba from '@/content/media/nexo/aprueba.webp';
import elevador from '@/content/media/nexo/elevador.webp';
import oficina from '@/content/media/nexo/oficina.webp';
import tablero from '@/content/media/nexo/tablero.webp';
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
            <Image src={tablero} alt="Tablero de órdenes de Nexo: recepción, diagnóstico, cotización, aprobación, reparación y entrega" sizes="92vw" className={s.board} />
            <Image src={tableroCerca} alt="Las columnas de aprobación y reparación del tablero" sizes="92vw" className={s.boardNear} />
          </div>
        </div>
      </div>
    </section>
  );
}

const MODULES = [
  { title: 'Órdenes de trabajo por etapas', image: ordenes, alt: 'Seis órdenes agrupadas por etapa, con su placa, cliente y vehículo' },
  { title: 'Agenda y citas', image: citas, alt: 'Agenda de un miércoles con citas confirmadas y puestos libres por hora' },
  { title: 'CRM, WhatsApp y recordatorios', image: crm, alt: 'Embudo de cotizaciones: nuevas, enviadas, en seguimiento y aprobadas' },
  { title: 'Inventario y catálogo', image: inventario, alt: 'Repuestos con precio, unidades disponibles y apartadas' },
  { title: 'Factura electrónica DIAN y cartera', image: trabajos, alt: 'Trabajos aprobados de una orden, con impuestos y total de $497.420, listos para facturar' },
];

/** Exclusive native disclosures; on wide screens the open one shows its capture in the panel beside the list. Structure from 21st.dev's "Features With Panel" (@scrollxui). */
export function Modules() {
  return (
    <section id="modulos" aria-labelledby="modulos-t" data-nav-field="light" className="scene-light gutter scroll-mt-16 bg-nube py-24 text-vuelo lg:py-36">
      <div className="mx-auto max-w-[1440px]">
        <h2 id="modulos-t" className="h2 max-w-[18ch]">Lo que pasa detrás de cada orden</h2>
        <div className={s.modules}>
          {MODULES.map((m, i) => (
            <details key={m.title} name="modulos-nexo" open={i === 0}>
              <summary>{m.title}</summary>
              <p>{text(m.title)}</p>
              <div className={s.panel}><Image src={m.image} alt={m.alt} sizes="(max-width: 1023px) 92vw, 800px" /></div>
            </details>
          ))}
        </div>
        <p className={s.also}>{text('Historial y encuestas')}</p>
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
          <h2 id="flota-t" className="h2 max-w-[14ch]">Tu flota, en la misma cuenta</h2>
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
