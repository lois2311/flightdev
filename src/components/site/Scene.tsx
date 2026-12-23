import type { ReactNode } from 'react';

// One field per scene, as on the home. The field sets text colour, the nav's tone (data-nav-field) and, through
// .scene-light / .scene-dark (globals.css), the accent and primary-action colours for the page's brand.
const TONE = {
  nube: 'bg-nube text-vuelo scene-light',
  blanco: 'bg-white text-vuelo scene-light',
  voltaje: 'bg-voltaje text-noche scene-light',
  noche: 'bg-noche text-hueso scene-dark',
  'nexo-noche': 'bg-nexo-noche text-hueso scene-dark',
} as const;
export type Tone = keyof typeof TONE;

export default function Scene({ tone = 'nube', id, labelledBy, label, pad = 'py-24 lg:py-32', className = '', children }: {
  tone?: Tone; id?: string; labelledBy?: string; label?: string; pad?: string; className?: string; children: ReactNode;
}) {
  const isDark = tone === 'noche' || tone === 'nexo-noche';
  return (
    <section id={id} aria-labelledby={labelledBy} aria-label={label} data-nav-field={isDark ? 'dark' : 'light'}
      className={`gutter scroll-mt-20 ${TONE[tone]} ${pad} ${className}`}>
      <div className="mx-auto max-w-[1440px]">{children}</div>
    </section>
  );
}

/** Page wrapper: the brand and nav label for everything inside (BrandNav reads the closest ancestor). */
export function BrandPage({ brand = 'flightdev', label, children }: { brand?: 'flightdev' | 'vendra' | 'nexo'; label: string; children: ReactNode }) {
  return <div data-brand={brand} data-nav-label={label}>{children}</div>;
}
