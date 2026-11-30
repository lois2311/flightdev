import PageHero from '@/components/site/PageHero';
import Scene, { BrandPage } from '@/components/site/Scene';
import CtaBand from '@/components/site/CtaBand';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Nosotros: empresa de tecnología en Manizales, Colombia',
  description: 'FlightDev es una empresa de tecnología de Manizales que construye productos SaaS propios y software empresarial para mejorar operaciones en Colombia.',
  path: '/nosotros',
});

const WAYS = [
  { title: 'Operamos lo que construimos', text: 'Vendra y FleetTrack son nuestros. Sabemos lo que cuesta mantener software en producción y diseñamos pensando en ese costo desde el primer día.' },
  { title: 'Cada semana, algo que se puede usar', text: 'Ves software funcionando en lugar de informes de avance. Las decisiones se toman con algo real en la pantalla.' },
  { title: 'Primero el proceso', text: 'Empezamos por las personas, los pasos y los números del negocio. La herramienta se elige después.' },
];

export default function AboutPage() {
  return (
    <BrandPage label="Nosotros">
      <PageHero
        crumbs={[{ name: 'Nosotros', path: '/nosotros' }]}
        title={<>Hacemos productos y los mantenemos.</>}
        lead="FlightDev nació en Manizales para construir software que las empresas usen todos los días. Hoy operamos productos propios y desarrollamos software para otras empresas con la misma disciplina."
      />

      <Scene tone="blanco" label="Visión y enfoque">
        <div className="grid gap-16 lg:grid-cols-2">
          {[
            ['Visión', 'Que una empresa mediana en Colombia tenga acceso a software tan bien hecho como el de una gran corporación, sin pagar por complejidad que no necesita.'],
            ['Enfoque', 'Construimos productos para industrias concretas, hoy comercio y transporte, y usamos lo aprendido en los desarrollos y automatizaciones para clientes.'],
          ].map(([t, d]) => (
            <div key={t} className="flex flex-col gap-5">
              <h2 className="eyebrow">{t}</h2>
              <p className="m-0 font-grotesk text-[clamp(1.6rem,2.6vw,2.4rem)] font-medium leading-[1.1] tracking-[-.025em] [text-wrap:pretty]">{d}</p>
            </div>
          ))}
        </div>
      </Scene>

      <Scene tone="noche" labelledBy="diferencia">
        <div className="grid gap-12 lg:grid-cols-12">
          <h2 id="diferencia" className="h2 lg:col-span-5">Cómo trabajamos.</h2>
          <dl className="m-0 border-t border-current/20 lg:col-span-7">
            {WAYS.map(w => (
              <div key={w.title} className="grid gap-3 border-b border-current/20 py-8 sm:grid-cols-2 sm:gap-10">
                <dt className="font-grotesk text-2xl font-semibold leading-tight tracking-[-.02em]">{w.title}</dt>
                <dd className="m-0 text-lg leading-snug text-current/75">{w.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Scene>

      <CtaBand title="Cuéntanos qué proceso te está costando." text="Te responde una persona del equipo con un siguiente paso concreto, aunque sea no construir nada." />
    </BrandPage>
  );
}
