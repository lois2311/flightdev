/** Window event: the field under the nav changed without a scroll (BrandNav listens). */
export const NAV_CONTEXT = 'nav-context';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
