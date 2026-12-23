import { ImageResponse } from 'next/og';
import { MARK } from '@/components/site/MorphMark';

export const alt = 'FlightDev | Vendra POS y software para empresas en Colombia';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Default social card: the FlightDev field (Nube) with the paper-plane mark. */
export default function OpengraphImage() {
  const m = MARK.flightdev;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#F6F8FB', color: '#0A1428', fontFamily: 'sans-serif' }}>
        <svg width="72" height="72" viewBox="0 0 100 100"><polygon points={m.a} fill="#1C63C4" /><polygon points={m.b} fill={m.ca} /></svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <span style={{ fontSize: 76, fontWeight: 700, lineHeight: 1, letterSpacing: -3 }}>Software que se usa todos los días.</span>
          <span style={{ fontSize: 30, color: '#4A5A72' }}>Vendra POS, Nexo (Taller y Flotas) y desarrollo de software. Manizales, Colombia.</span>
        </div>
        <span style={{ fontSize: 120, fontWeight: 700, letterSpacing: -6, lineHeight: 0.8, marginBottom: -40 }}>flightdev</span>
      </div>
    ),
    size,
  );
}
