import MorphMark from '@/components/site/MorphMark';
import { QUOTE_DAYS, type ProductId } from '@/content/pricing';
import s from './below.module.css';

// Only what the site already promises elsewhere: the request form, the products' FAQs and the services' process.
const FIRST = 'Te escribimos por WhatsApp';
const STEPS: Record<ProductId, { title: string; text: string }[]> = {
  vendra: [
    { title: FIRST, text: `Tu cotización queda guardada con su número, y el precio se mantiene ${QUOTE_DAYS} días.` },
    { title: 'Lo dejamos listo contigo', text: 'Configuramos puntos, usuarios y facturación, y cargamos tus productos desde el listado que ya tengas.' },
    { title: 'Vendes con respaldo', text: 'La misma gente que te ayudó a empezar te sigue atendiendo después.' },
  ],
  software: [
    { title: FIRST, text: 'Hablamos del proceso, de las personas que lo usan y de lo que hoy te cuesta el problema.' },
    { title: 'Una primera versión útil', text: 'En semanas entregamos una versión que resuelve el problema más costoso.' },
    { title: 'Avances cada semana', text: 'Decides con algo real en pantalla, y seguimos contigo después del lanzamiento.' },
  ],
  nexo: [
    { title: FIRST, text: 'Te enviamos el precio completo para tu taller, sin cargos que aparezcan después.' },
    { title: 'Pasamos tus datos', text: 'Importamos contigo clientes, vehículos e inventario, y configuramos horarios, plantillas de WhatsApp y facturación.' },
    { title: 'El taller recibe en tablet', text: 'Empiezas con Nexo Taller y sumas FleetTrack cuando tu flota lo necesite.' },
  ],
};

/** The quote's stub: what happens once it is asked for, for the product chosen above. The plane climbs the route as it is read. */
export default function AfterQuote({ product }: { product: ProductId }) {
  return (
    <section aria-labelledby="despues-t" data-brand="flightdev" data-nav-label="Qué sigue" data-nav-field="light" className={s.after}>
      <div className={s.route}>
        <h2 id="despues-t" className="h2">Qué pasa cuando la pides.</h2>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={s.path}><line x1="0" y1="100" x2="100" y2="0" vectorEffect="non-scaling-stroke" /></svg>
        <ol className={s.steps}>
          {STEPS[product].map((step, i) => (
            <li key={step.title}><span aria-hidden="true" className={s.stop}>{i + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>
          ))}
        </ol>
        <div aria-hidden="true" className={s.flight}><MorphMark brand="flightdev" fold="#0C2340" size={64} /></div>
      </div>
    </section>
  );
}
