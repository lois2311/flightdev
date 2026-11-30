import PageHero from './PageHero';
import JsonLd from './JsonLd';
import Faq from './Faq';
import Scene, { BrandPage } from './Scene';
import Cta from '../ui/Cta';
import LeadSection from '../leads/LeadSection';
import type { Service } from '@/content/services';
import { serviceLd } from '@/lib/seo';

export default function ServicePage({ s }: { s: Service }) {
  return (
    <BrandPage label={s.name}>
      <JsonLd data={serviceLd({ name: s.name, description: s.seo.description, path: s.path })} />
      <PageHero
        crumbs={[{ name: s.name, path: s.path }]}
        eyebrow="Servicio"
        title={s.h1}
        lead={s.lead}
        actions={<Cta href="#demo" label="Cuéntanos tu caso" track="click_contact" product={s.product} />}
      />

      <Scene tone="blanco" labelledBy="cuando">
        <div className="grid gap-12 lg:grid-cols-12">
          <h2 id="cuando" className="h2 lg:col-span-5">¿Cuándo tiene sentido?</h2>
          <ul className="m-0 flex list-none flex-col border-t border-current/15 p-0 lg:col-span-7">
            {s.when.map(w => <li key={w} className="border-b border-current/15 py-6 text-xl leading-snug">{w}</li>)}
          </ul>
        </div>
      </Scene>

      <Scene tone="nube" labelledBy="que-hacemos">
        <h2 id="que-hacemos" className="h2">Qué hacemos.</h2>
        <dl className="m-0 mt-14 grid gap-px overflow-hidden rounded-3xl border border-current/10 bg-current/10 md:grid-cols-2">
          {s.offer.map(o => (
            <div key={o.title} className="flex flex-col gap-3 bg-nube p-8 lg:p-10">
              <dt className="font-grotesk text-2xl font-semibold tracking-[-.02em]">{o.title}</dt>
              <dd className="m-0 text-lg leading-snug text-current/75">{o.text}</dd>
            </div>
          ))}
        </dl>
      </Scene>

      <Scene tone="noche" labelledBy="como">
        <h2 id="como" className="h2">Cómo lo hacemos.</h2>
        <ol className="m-0 mt-14 grid list-none gap-10 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {s.process.map((p, i) => (
            <li key={p.title} className="flex flex-col gap-3 border-t border-current/20 pt-6">
              <span className="font-grotesk text-6xl font-semibold tabular-nums tracking-[-.04em] text-(--accent)">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="m-0 mt-4 font-grotesk text-2xl font-semibold tracking-[-.02em]">{p.title}</h3>
              <p className="m-0 leading-snug text-current/75">{p.text}</p>
            </li>
          ))}
        </ol>
      </Scene>

      <Faq items={s.faqs} />

      <LeadSection
        title="Cuéntanos tu caso"
        text="Describe el proceso o el problema. Te respondemos con una recomendación concreta y el siguiente paso."
        points={['Respuesta de una persona del equipo', 'Diagnóstico antes de cualquier cotización', 'Si no conviene construir, te lo decimos']}
        product={s.product}
        formName={s.product}
      />
    </BrandPage>
  );
}
