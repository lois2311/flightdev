'use client';

import { useEffect } from 'react';

const SPLIT = [
  { channel: 'r', scale: 14.8, keep: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { channel: 'g', scale: 13, keep: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { channel: 'b', scale: 11.2, keep: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' },
];

/**
 * The lens behind `.glass` (globals.css), adapted from 21st.dev/@pedro21062014/components/liquid-glass-button: one filter
 * for every button, each colour bent a little differently so the rim splits the light. Also moves the light to the pointer.
 */
export default function GlassLens() {
  useEffect(() => {
    // Only Chromium bends what is behind an element; the other browsers keep the blurred glass.
    if ('userAgentData' in navigator) document.documentElement.dataset.lens = '';
    const light = (e: PointerEvent) => {
      const glass = e.target instanceof Element ? e.target.closest<HTMLElement>('.glass') : null;
      if (!glass) return;
      const box = glass.getBoundingClientRect();
      glass.style.setProperty('--x', `${e.clientX - box.left}px`);
      glass.style.setProperty('--y', `${e.clientY - box.top}px`);
    };
    addEventListener('pointermove', light, { passive: true });
    return () => removeEventListener('pointermove', light);
  }, []);

  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
      <filter id="lente" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href="/papel/v1/lente.png" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map" />
        {SPLIT.map(({ channel, scale, keep }) => [
          <feDisplacementMap key={`${channel}-bend`} in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" />,
          <feColorMatrix key={channel} type="matrix" values={keep} result={channel} />,
        ])}
        <feBlend in="r" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b" mode="screen" />
      </filter>
    </svg>
  );
}
