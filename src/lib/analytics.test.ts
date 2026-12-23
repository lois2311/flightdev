import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getQuickLeadCopy } from '@/components/leads/QuickLead';
import { hasConsentTracking, sanitizeAnalyticsParams, track } from './analytics';

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }));

const SRC = join(process.cwd(), 'src');
const sourceFiles = (readdirSync(SRC, { recursive: true }) as string[])
  .filter(f => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.ts'))
  .map(f => ({ file: f.replace(/\\/g, '/'), text: readFileSync(join(SRC, f), 'utf8') }));

describe('analytics helpers', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('strips undefined values and PII keys from analytics params', () => {
    expect(sanitizeAnalyticsParams({
      product: 'vendra',
      label: 'footer-whatsapp',
      email: 'user@example.com',
      phone: '3001234567',
      name: 'Juan',
      message: 'Hola',
      empty: undefined,
    })).toEqual({
      product: 'vendra',
      label: 'footer-whatsapp',
    });
  });

  it('does not throw during SSR when window is undefined', () => {
    expect(() => track('whatsapp_click', { product: 'vendra' })).not.toThrow();
  });

  it('dispatches conversion and interaction events with at most one Meta Lead per lead_created', () => {
    const gtag = vi.fn();
    const fbq = vi.fn();
    vi.stubGlobal('window', { location: { pathname: '/productos/vendra' }, gtag, fbq });

    // Anchor / product CTA click must NOT trigger Meta Lead
    track('product_cta_click', { product: 'vendra', label: 'pildora-demo' });
    expect(fbq).not.toHaveBeenCalled();

    // Canonical conversion fires exactly one Meta Lead
    track('lead_created', { form: 'vendra-hero', product: 'vendra', lead_type: 'demo' });
    expect(gtag).toHaveBeenCalledWith('event', 'lead_created', {
      page_path: '/productos/vendra',
      form: 'vendra-hero',
      product: 'vendra',
      lead_type: 'demo',
    });
    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith('track', 'Lead', { content_name: 'vendra' });

    // WhatsApp and pricing_view map to Contact / ViewContent respectively
    track('whatsapp_click', { product: 'vendra', label: 'vendra-planes-whatsapp' });
    expect(fbq).toHaveBeenCalledWith('track', 'Contact', { content_name: 'vendra' });

    track('pricing_view', { product: 'vendra', label: 'vendra-planes-dian' });
    expect(fbq).toHaveBeenCalledWith('track', 'ViewContent', { content_name: 'vendra' });
  });

  it('activates cookie-consent controls whenever GA4 or Meta Pixel is configured', () => {
    expect(hasConsentTracking('', '')).toBe(false);
    expect(hasConsentTracking('G-12345', '')).toBe(true);
    expect(hasConsentTracking('', '987654')).toBe(true);
    expect(hasConsentTracking('G-12345', '987654')).toBe(true);
  });
});

describe('analytics taxonomy regression guards', () => {
  it('contains no legacy click_contact or click_demo tracking events in app or components', () => {
    const legacyHits = sourceFiles
      .filter(({ file }) => file.startsWith('app/') || file.startsWith('components/'))
      .filter(({ text }) => /['"](?:click_contact|click_demo)['"]/.test(text))
      .map(({ file }) => file);
    expect(legacyHits).toEqual([]);
  });

  it('never emits demo_request on anchor clicks or anywhere as a duplicate conversion', () => {
    const hits = sourceFiles
      .filter(({ text }) => /demo_request/.test(text))
      .map(({ file }) => file);
    expect(hits).toEqual([]);
  });

  it('only emits view_product from TrackView (never on navigation cards)', () => {
    const hits = sourceFiles
      .filter(({ file }) => file.startsWith('app/') || file.startsWith('components/'))
      .filter(({ text }) => /view_product/.test(text))
      .map(({ file }) => file);
    expect(hits).toEqual(['components/site/TrackView.tsx']);
  });
});

describe('QuickLead reusable product copy', () => {
  it('returns distinct, accurate product copy for Vendra, Nexo (fleettrack), and generic services', () => {
    const vendra = getQuickLeadCopy('vendra');
    expect(vendra.formAriaLabel).toContain('Vendra POS');
    expect(vendra.whatsappMessage('Ana', 'Ferretería Sur')).toContain('Vendra POS');

    const nexo = getQuickLeadCopy('fleettrack');
    expect(nexo.formAriaLabel).toContain('Nexo');
    expect(nexo.whatsappMessage('Carlos', 'Taller Norte')).toContain('Nexo');
    expect(nexo.whatsappMessage('Carlos', 'Taller Norte')).not.toContain('Vendra');

    const software = getQuickLeadCopy('software');
    expect(software.formAriaLabel).toContain('FlightDev');
    expect(software.businessOptions).toBeNull();
  });
});
