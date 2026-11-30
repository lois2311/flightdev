import Link from 'next/link';
import type { Metadata } from 'next';
import MorphMark from '@/components/site/MorphMark';
import Scene, { BrandPage } from '@/components/site/Scene';

export const metadata: Metadata = { title: 'Página no encontrada', robots: { index: false } };

export default function NotFound() {
  return (
    <BrandPage label="Página no encontrada">
      <Scene tone="nube" pad="pb-28 pt-36 lg:pt-48" className="min-h-[80svh]">
        <div className="flex max-w-3xl flex-col items-start gap-7">
          <MorphMark brand="flightdev" fold="#0C2340" size={72} />
          <span className="eyebrow">Error 404</span>
          <h1 className="m-0 font-grotesk text-[clamp(2.8rem,7vw,6.4rem)] font-semibold leading-[.92] tracking-[-.045em]">Esta ruta no existe.</h1>
          <p className="m-0 text-xl leading-snug text-current/75">Puede que el enlace esté desactualizado. Estas páginas sí te pueden ayudar:</p>
          <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
            {[['/', 'Inicio'], ['/productos', 'Productos'], ['/blog', 'Blog'], ['/contacto', 'Contacto']].map(([h, l]) => (
              <li key={h}><Link href={h} className="btn btn-secondary">{l}</Link></li>
            ))}
          </ul>
        </div>
      </Scene>
    </BrandPage>
  );
}
