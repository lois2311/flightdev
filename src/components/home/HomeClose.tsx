import { waLink } from '@/config';
import { DIR, TALL } from './paperStageMotion';
import s from './below.module.css';

/** The film's nightfall closes the home: one more chance to quote, then the footer's sheet covers the mountains. */
export default function HomeClose() {
  return (
    <section aria-labelledby="cierre-t" data-own-whatsapp data-nav-field="dark" className={`${s.close} scene-dark`}>
      <picture>
        <source media={TALL} srcSet={`${DIR}/cierre-v.webp`} />
        <img src={`${DIR}/cierre.webp`} alt="El avión de papel azul vuela de noche sobre la cordillera" loading="lazy" decoding="async" />
      </picture>
      <div className={s.last}>
        <h2 id="cierre-t" className="h2">¿Cotizamos lo tuyo?</h2>
        <p>Elige producto y plan, deja tu nombre y tu WhatsApp, y te escribimos.</p>
        <div>
          <a href="#cotizar" data-track="cta_click" data-track-label="cierre-cotizar" className="btn btn-primary glass">Armar mi cotización</a>
          <a href={waLink('Hola, vengo de la página de FlightDev y quiero más información.')} target="_blank" rel="noopener noreferrer" data-track="whatsapp_click" data-track-label="cierre-whatsapp" className="btn btn-secondary glass">Por WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
