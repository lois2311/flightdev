import gsap from 'gsap';

export type Brand = 'vendra' | 'flightdev';

// Both marks are two triangles that share an edge: the paper plane's crease (40,64)-(96,8) unfolds into the diamond's
// split (50,100)-(50,0). Vertices are listed in matching order so the morph is a straight point-to-point tween.
// Colours are the pair each mark uses on dark surfaces (the nav pill is always dark).
export const MARK: Record<Brand, { a: string; b: string; ca: string; cb: string }> = {
  flightdev: { a: '4,50 96,8 40,64', b: '40,64 96,8 54,94', ca: '#2F8CFF', cb: '#7DB8FF' },
  vendra: { a: '0,50 50,0 50,100', b: '50,100 50,0 100,50', ca: '#B4E854', cb: '#7FB52E' },
};

export default function MorphMark({ brand, size = 28, fold, className = '' }: { brand: Brand; size?: number; fold?: string; className?: string }) {
  const m = MARK[brand];
  return (
    <svg data-mark width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={`overflow-visible ${className}`}>
      <polygon data-mark-a points={m.a} fill={m.ca} />
      <polygon data-mark-b points={m.b} fill={fold ?? m.cb} />
    </svg>
  );
}

/** Tween an existing MorphMark to `brand`. Returns the timeline so callers can scrub or await it. */
export function morphMark(svg: Element, brand: Brand, { duration = 0.8, fold, ease = 'expo.inOut' }: { duration?: number; fold?: string; ease?: string } = {}) {
  const m = MARK[brand];
  return gsap.timeline({ defaults: { duration, ease, overwrite: 'auto' } })
    .to(svg.querySelector('[data-mark-a]'), { attr: { points: m.a }, fill: m.ca }, 0)
    .to(svg.querySelector('[data-mark-b]'), { attr: { points: m.b }, fill: fold ?? m.cb }, 0);
}
