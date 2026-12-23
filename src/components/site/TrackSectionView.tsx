'use client';

import { useEffect, useRef } from 'react';
import { track, type AnalyticsEvent } from '@/lib/analytics';

/** Observe an element once and disconnect immediately after its first intersection. Safe when IntersectionObserver is unavailable. */
export function observeSectionOnce(el: Element | null, onEnter: () => void, threshold = 0.25): () => void {
  if (!el || typeof IntersectionObserver === 'undefined') return () => {};
  let fired = false;
  const io = new IntersectionObserver(entries => {
    if (!fired && entries.some(e => e.isIntersecting)) {
      fired = true;
      onEnter();
      io.disconnect();
    }
  }, { threshold });
  io.observe(el);
  return () => io.disconnect();
}

/** Fires an analytics event once when the observed anchor enters the viewport. */
export default function TrackSectionView({ event, product, label }: {
  event: AnalyticsEvent; product?: string; label?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => observeSectionOnce(ref.current, () => track(event, { product, label })), [event, product, label]);

  return <span ref={ref} aria-hidden="true" className="block h-px w-px" />;
}
