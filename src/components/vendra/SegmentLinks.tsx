import Link from 'next/link';
import Scene, { type Tone } from '@/components/site/Scene';
import { VENDRA_SEGMENTS, segmentPath } from '@/content/vendra-segments';

/** "Por tipo de negocio": links to the per-segment landings. `current` drops the page you are on. */
export default function SegmentLinks({ current, tone = 'blanco', title = 'Vendra por tipo de negocio.' }: { current?: string; tone?: Tone; title?: string }) {
  const links = VENDRA_SEGMENTS.filter(s => s.slug !== current);
  return (
    <Scene tone={tone} labelledBy="por-negocio" pad="py-20 lg:py-24">
      <h2 id="por-negocio" className="h2 max-w-[18ch]">{title}</h2>
      <ul className="m-0 mt-10 flex list-none flex-wrap gap-3 p-0">
        {links.map(s => (
          <li key={s.slug}>
            <Link href={segmentPath(s.slug)}
              className="flex items-center rounded-full border border-current/20 px-5 py-3 font-grotesk text-lg font-medium underline-offset-4 transition-colors hover:border-current hover:underline">
              {s.label}
            </Link>
          </li>
        ))}
      </ul>
    </Scene>
  );
}
