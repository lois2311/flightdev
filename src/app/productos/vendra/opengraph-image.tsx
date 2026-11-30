import { ImageResponse } from 'next/og';
import { MARK } from '@/components/site/MorphMark';

export const alt = 'Vendra POS: vende en el piso, cobra en la caja';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Vendra's own social card: Voltaje field, no FlightDev (the logo sits on a Noche plate, never on Voltaje). */
export default function OpengraphImage() {
  const m = MARK.vendra;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#B4E854', color: '#0A1428', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, alignSelf: 'flex-start', background: '#0A1428', color: '#F6F8FB', borderRadius: 18, padding: '16px 24px' }}>
          <svg width="44" height="44" viewBox="0 0 100 100"><polygon points={m.a} fill={m.ca} /><polygon points={m.b} fill={m.cb} /></svg>
          <span style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>vendra</span>
          <span style={{ fontSize: 18, fontWeight: 700, background: '#B4E854', color: '#0A1428', borderRadius: 6, padding: '2px 8px' }}>POS</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <span style={{ fontSize: 96, fontWeight: 700, lineHeight: 0.95, letterSpacing: -4 }}>Vende en el piso. Cobra en la caja.</span>
          <span style={{ fontSize: 30 }}>Punto de venta y factura electrónica DIAN para comercios en Colombia.</span>
        </div>
      </div>
    ),
    size,
  );
}
