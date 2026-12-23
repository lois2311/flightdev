'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import FlightDevLogo from '@/components/site/FlightDevLogo';
import TrackSectionView from '@/components/site/TrackSectionView';
import VendraLogo from '@/components/vendra/VendraLogo';
import { NexoTallerLogo } from '@/components/nexo/NexoMarks';
import { CONTACT_EMAIL, SITE_URL } from '@/config';
import { CATALOG, cop, planOf, PRICE_PROMISE, PRICES_APPROVED, quote, QUOTE_DAYS, SHOW_PRICES, type Pay, type ProductId } from '@/content/pricing';
import { NEXO, VENDRA } from '@/content/products';
import { SOFTWARE } from '@/content/services';
import { NAV_CONTEXT, reducedMotion } from '@/lib/fx';
import QuoteRequest from './QuoteRequest';
import s from './quote.module.css';

const PRODUCTS: { id: ProductId; caption: string; page: string; more: string; logo: (height: number) => ReactNode }[] = [
  { id: 'vendra', caption: 'Punto de venta', page: VENDRA.path, more: 'Conocer Vendra en detalle', logo: h => <VendraLogo theme="light" size={h} /> },
  { id: 'software', caption: 'Software a la medida', page: SOFTWARE.path, more: 'Ver cómo trabajamos', logo: h => <FlightDevLogo height={h} /> },
  { id: 'nexo', caption: 'Talleres automotrices', page: NEXO.path, more: 'Conocer Nexo en detalle', logo: h => <NexoTallerLogo theme="light" height={h} /> },
];
const PAY: Record<Pay, string> = { mensual: 'Mes a mes', anual: 'Un año, con 15 % menos' };

/** The number travels to its new value, so the visitor sees what each choice costs. Screen readers get only the final one. */
function Amount({ value }: { value: number }) {
  const el = useRef<HTMLSpanElement>(null), shown = useRef(value);
  useLayoutEffect(() => {
    const o = { v: reducedMotion() ? value : shown.current };
    const paint = () => { shown.current = o.v; el.current!.textContent = cop(o.v); };
    paint();
    const t = gsap.to(o, { v: value, duration: 0.42, ease: 'power3.out', onUpdate: paint });
    return () => { t.kill(); };
  }, [value]);
  return <><span ref={el} aria-hidden="true">{cop(value)}</span><output className="sr-only">{cop(value)}</output></>;
}

function savePdf() {
  document.documentElement.dataset.print = 'quote'; // globals.css prints only the sheet
  addEventListener('afterprint', () => { delete document.documentElement.dataset.print; }, { once: true });
  print();
}

/** The sheet the stage was carrying ends here as the visitor's own quote. Three choices, the price in sight, contact last. */
export default function QuoteBuilder({ product, onProduct }: { product: ProductId; onProduct: (p: ProductId) => void }) {
  const [picked, setPicked] = useState<Partial<Record<ProductId, string>>>({});
  const [pay, setPay] = useState<Pay>('mensual');
  const [touched, setTouched] = useState(false);
  const [until, setUntil] = useState('');
  const [numbers, setNumbers] = useState<Record<string, string>>({}); // one per quote already sent in this visit
  const item = CATALOG[product], brand = PRODUCTS.find(p => p.id === product)!, plan = planOf(product, picked[product] ?? item.preferred), q = quote(product, plan.id, pay);
  const priced = q.total !== null, id = `${product}-${plan.id}-${pay}`, number = numbers[id];

  // The page is static: the date belongs to the visitor's day, not to the build's.
  useEffect(() => setUntil(new Date(Date.now() + QUOTE_DAYS * 864e5).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })), []);
  useEffect(() => { dispatchEvent(new Event(NAV_CONTEXT)); }, [product]); // the nav takes the chosen product's brand

  const ask = priced ? 'Quiero esta cotización' : product === 'software' ? 'Quiero hablar de un proyecto' : 'Quiero cotizar';
  const detail = product === 'software' ? plan.name : `${item.name}, plan ${plan.name}${priced ? `, pago ${pay}. Primer pago: ${cop(q.total!)}` : ''}`;

  return (
    <section id="cotizar" aria-labelledby="cotizar-t" data-own-whatsapp data-brand={product === 'software' ? 'flightdev' : product} data-nav-label="Cotización" data-nav-field="light" className={`${s.quote} scene-light`}>
      <form className={s.choices} onSubmit={e => e.preventDefault()} onChange={() => setTouched(true)}>
        <TrackSectionView event="pricing_view" label="home-cotizador" />
        <h2 id="cotizar-t">Arma tu cotización.</h2>
        <p className={s.lead}>{priced ? <><b>{PRICE_PROMISE[0]}</b> {PRICE_PROMISE[1]}</> : 'Elige lo que necesitas y te enviamos por WhatsApp el precio completo, sin cargos que aparezcan después.'}</p>

        <fieldset>
          <legend>¿Qué necesitas?</legend>
          <div className={s.brands}>
            {PRODUCTS.map(p => (
              <label key={p.id}>
                <input type="radio" name="producto" value={p.id} checked={product === p.id} onChange={() => onProduct(p.id)} />
                {p.logo(22)}<span>{p.caption}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>{item.ask}</legend>
          <div className={s.plans}>
            {item.plans.map(p => (
              <label key={p.id}>
                <input type="radio" name="plan" value={p.id} checked={plan.id === p.id} onChange={() => setPicked({ ...picked, [product]: p.id })} />
                <b>{p.name}</b>
                {SHOW_PRICES && item.plans.some(x => x.monthly) && <span className={s.price}>{p.monthly ? `${cop(p.monthly)} al mes` : 'A cotizar'}</span>}
                <small>{p.includes.join('. ')}</small>
              </label>
            ))}
          </div>
          <Link href={brand.page} data-track="product_cta_click" data-track-label="cotizador-conocer" data-product={product} className={s.more}>{brand.more} <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </fieldset>

        {priced && (
          <fieldset>
            <legend>¿Cómo prefieres pagar?</legend>
            <div className={s.pay}>
              {(Object.keys(PAY) as Pay[]).map(k => (
                <label key={k}><input type="radio" name="pago" value={k} checked={pay === k} onChange={() => setPay(k)} />{PAY[k]}</label>
              ))}
            </div>
          </fieldset>
        )}
      </form>

      <div className={s.desk} data-product={product}>
        <div className={s.sheet}>
          {brand.logo(product === 'vendra' ? 34 : 38)}
          <p className={s.date}>{number && <><b>{priced ? 'Cotización' : 'Solicitud'} {number}</b><br /></>}{priced ? `${number ? 'Válida' : 'Cotización válida'} ${until ? `hasta el ${until}` : `por ${QUOTE_DAYS} días`}` : 'Propuesta por definir'}</p>
          <div key={`${plan.id}-${pay}`} className={touched ? s.print : ''}>
            <dl>
              <dt className={s.strong}>{product === 'software' ? plan.name : `Plan ${plan.name}`}</dt>
              {plan.includes.map(t => <dd key={t} className={s.note}>{t}</dd>)}
            </dl>
            {priced && <dl>{q.lines.map(l => <div key={l.label} className={s.row}><dt>{l.label}</dt><dd>{cop(l.amount)}</dd></div>)}</dl>}
          </div>
          <p className={s.total}>{priced ? 'Primer pago' : 'Precio'} <strong>{priced ? <Amount value={q.total!} /> : 'A cotizar'}</strong></p>
          <p className={s.after}>{q.note}{priced && plan.extra && <><br />{plan.extra}</>}{plan.apart && <><br /><b>Se paga aparte:</b> {plan.apart}</>}</p>
          <QuoteRequest choice={{ product, plan: plan.id, pay }} priced={priced} ask={ask} detail={detail} number={number} onNumber={n => setNumbers(p => ({ ...p, [id]: n }))} onPdf={savePdf} />
          <p className={s.issuer}>Cotización de FlightDev, Manizales, Colombia. {CONTACT_EMAIL}. {SITE_URL.replace(/^https?:\/\//, '')}</p>
        </div>
        {priced && !PRICES_APPROVED && <p className={s.draft}>Precios propuestos, sin aprobar. Solo se ven en desarrollo.</p>}
      </div>
    </section>
  );
}
