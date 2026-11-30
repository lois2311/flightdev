import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { AnalyticsEvent } from '@/lib/analytics';

// The primary action takes its colours from the scene (globals.css: --cta-bg / --cta-fg), so one component fits every field and brand.
export default function Cta({ href, label, variant = 'primary', track = 'cta_click', product }: {
  href: string; label: string; variant?: 'primary' | 'secondary'; track?: AnalyticsEvent; product?: string;
}) {
  const cls = `btn btn-${variant}`;
  const data = { 'data-track': track, 'data-track-label': label, 'data-product': product };
  const icon = variant === 'primary' && <ArrowUpRight size={18} aria-hidden="true" />;
  return href.startsWith('http')
    ? <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...data}>{label}{icon}</a>
    : <Link href={href} className={cls} {...data}>{label}{icon}</Link>;
}
