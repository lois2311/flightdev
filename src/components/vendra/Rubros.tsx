import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import tiendas from '@/content/media/vendra/tiendas.webp';
import ferreterias from '@/content/media/vendra/ferreterias.webp';
import restaurantes from '@/content/media/vendra/restaurantes.webp';
import distribuidoras from '@/content/media/vendra/distribuidoras.webp';
import { VENDRA_SEGMENTS, segmentPath } from '@/content/vendra-segments';
import s from './rubros.module.css';

const PHOTO: Record<string, typeof tiendas> = { tiendas, ferreterias, restaurantes, distribuidoras };

/** One photo per kind of business; each opens its own page. Behaviour from 21st.dev's "Hover Expand" (@educalvolpz), in CSS alone. */
export default function Rubros() {
  return (
    <section aria-labelledby="rubros-t" data-nav-field="light" className="scene-light gutter bg-nube py-24 text-vuelo lg:py-32">
      <div className="mx-auto max-w-[1440px]">
        <h2 id="rubros-t" className="h2 max-w-[16ch]">Vendra se adapta a lo que vendes</h2>
        <div className={s.row}>
          {VENDRA_SEGMENTS.map(r => (
            <Link key={r.slug} href={segmentPath(r.slug)} data-track="product_cta_click" data-track-label={`rubro-${r.slug}`} data-product="vendra" className={s.panel}>
              <Image src={PHOTO[r.slug]} alt="" sizes="(max-width: 767px) 92vw, 640px" />
              <span className={s.name}>{r.label} <ArrowUpRight size={20} aria-hidden="true" /></span>
              <span className={s.intro}>{r.flow}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
