import { describe, expect, it } from 'vitest';
import { BUSINESS, formatPhoneDisplay, parseSameAs, toSocialProfiles } from '@/config';
import { NEXO, VENDRA, getVendraConversionState } from '@/content/products';
import { GET as getLlmsTxt } from '@/app/llms.txt/route';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { localBusinessLd, organizationLd, softwareLd, webPageAboutSoftwareLd, websiteLd } from './seo';

describe('config helpers', () => {
  it('validates, normalizes, and deduplicates SAME_AS URLs', () => {
    const urls = parseSameAs(' https://www.linkedin.com/company/flightdev/ , not-a-url, ftp://bad.example.com, https://www.linkedin.com/company/flightdev, https://instagram.com/flightdevco/ ');
    expect(urls).toEqual([
      'https://www.linkedin.com/company/flightdev',
      'https://instagram.com/flightdevco',
    ]);
  });

  it('derives readable social profile labels from URLs', () => {
    expect(toSocialProfiles([
      'https://www.linkedin.com/company/flightdev',
      'https://www.instagram.com/flightdevco',
      'https://example.org/profile',
    ])).toEqual([
      { label: 'LinkedIn', url: 'https://www.linkedin.com/company/flightdev' },
      { label: 'Instagram', url: 'https://www.instagram.com/flightdevco' },
      { label: 'example.org', url: 'https://example.org/profile' },
    ]);
  });

  it('formats Colombian phone numbers cleanly', () => {
    expect(formatPhoneDisplay('573155508627')).toBe('+57 315 550 8627');
    expect(formatPhoneDisplay('')).toBe('');
  });
});

describe('JSON-LD builders', () => {
  it('emits Organization with verified Manizales/Caldas locality and regional areaServed without fabricated streetAddress', () => {
    const org = organizationLd({ streetAddress: undefined, postalCode: undefined, sameAs: [] });
    expect(org['@type']).toBe('Organization');
    expect(org.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Manizales',
      addressRegion: 'Caldas',
      addressCountry: 'CO',
    });
    expect(org.contactPoint['@type']).toBe('ContactPoint');
    expect(org.areaServed.some(a => a.name === 'Manizales')).toBe(true);
    expect(org.areaServed.some(a => a.name === 'Pereira')).toBe(true);
    expect(org.areaServed.some(a => a.name === 'Armenia')).toBe(true);
    expect(org.areaServed.some(a => a.name === 'Colombia')).toBe(true);
    expect('sameAs' in org).toBe(false);
  });

  it('omits LocalBusiness when no verified streetAddress is configured', () => {
    expect(localBusinessLd({ streetAddress: undefined })).toBeNull();
  });

  it('emits LocalBusiness + ProfessionalService linked to Organization when streetAddress and geo are configured', () => {
    const lb = localBusinessLd({
      streetAddress: 'Calle 10 # 20-30',
      postalCode: '170001',
      geo: { latitude: 5.06889, longitude: -75.51738 },
      sameAs: ['https://www.linkedin.com/company/flightdev'],
    });
    expect(lb).not.toBeNull();
    expect(lb?.['@type']).toEqual(['LocalBusiness', 'ProfessionalService']);
    expect(lb?.address.streetAddress).toBe('Calle 10 # 20-30');
    expect(lb?.geo).toEqual({ '@type': 'GeoCoordinates', latitude: 5.06889, longitude: -75.51738 });
    expect(lb?.parentOrganization).toEqual({ '@id': 'https://www.flightdevco.com/#organization' });
  });

  it('links WebSite and SoftwareApplication to Organization and only emits Offer when numeric price is provided', () => {
    const web = websiteLd();
    expect(web.publisher).toEqual({ '@id': 'https://www.flightdevco.com/#organization' });

    const swNoPrice = softwareLd({
      name: VENDRA.name, description: VENDRA.seo.description, path: VENDRA.path, category: 'BusinessApplication',
    });
    expect(swNoPrice.provider).toEqual({ '@id': 'https://www.flightdevco.com/#organization' });
    expect('offers' in swNoPrice).toBe(false);

    const swWithPrice = softwareLd({
      name: VENDRA.name, description: VENDRA.seo.description, path: VENDRA.path, category: 'BusinessApplication',
      startingPriceCop: 89000,
    });
    expect('offers' in swWithPrice && swWithPrice.offers).toMatchObject({
      '@type': 'Offer',
      price: 89000,
      priceCurrency: 'COP',
    });
  });
});

describe('Vendra conversion state', () => {
  it('defaults to quote CTA mode and hides testimonials when neither prices nor testimonials are approved', () => {
    const state = getVendraConversionState(VENDRA);
    expect(state.showQuoteCta).toBe(true);
    expect(state.showTestimonials).toBe(false);
    expect(state.hasPublicPlans).toBe(false);
  });

  it('switches cleanly when approved plans or testimonials are provided', () => {
    const state = getVendraConversionState({
      priceFrom: '$89.000/mes',
      plans: [{
        name: 'Inicio', audience: 'Emprendedores', price: '$89.000', billing: 'mensual',
        documents: '200 facturas DIAN', summary: 'Para tiendas que inician.', features: ['1 punto'],
      }],
      testimonials: [{ quote: 'Muy rápido.', name: 'Ana', business: 'Ferretería Central', city: 'Manizales' }],
    });
    expect(state.hasPublicPlans).toBe(true);
    expect(state.hasPriceFrom).toBe(true);
    expect(state.showQuoteCta).toBe(false);
    expect(state.showTestimonials).toBe(true);
  });
});

describe('llms.txt, sitemap, and robots', () => {
  it('serves llms.txt with verified routes, Manizales/Eje Cafetero coverage, and no legacy fleettrack URL', async () => {
    const res = getLlmsTxt();
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/plain');
    const text = await res.text();
    expect(text).toContain('Manizales, Caldas, Colombia');
    expect(text).toContain('/productos/vendra');
    expect(text).toContain('/productos/vendra/tiendas');
    expect(text).toContain('/productos/vendra/ferreterias');
    expect(text).toContain('/productos/nexo');
    expect(text).not.toContain('/productos/fleettrack');
  });

  it('includes core Vendra routes in sitemap and exposes sitemap in robots', () => {
    const urls = sitemap().map(e => e.url);
    expect(urls.some(u => u.endsWith('/productos/vendra'))).toBe(true);
    expect(urls.some(u => u.endsWith('/productos/vendra/ferreterias'))).toBe(true);
    expect(urls.some(u => u.endsWith('/productos/fleettrack'))).toBe(false);

    const r = robots();
    expect(r.sitemap).toMatch(/\/sitemap\.xml$/);
  });

  it('does not assume a voice phone number from WhatsApp when NEXT_PUBLIC_BUSINESS_PHONE is unset', () => {
    expect(BUSINESS.whatsappNumber).toBeTruthy();
    if (!process.env.NEXT_PUBLIC_BUSINESS_PHONE) {
      expect(BUSINESS.phoneE164).toBe('');
      const org = organizationLd();
      expect('telephone' in org).toBe(false);
    }
  });

  it('keeps Vendra and Nexo SEO metadata concise and aligned with priority concepts', () => {
    expect(VENDRA.seo.title.length).toBeLessThanOrEqual(62);
    expect(VENDRA.seo.description.length).toBeLessThanOrEqual(162);
    expect(VENDRA.seo.title).toMatch(/POS/i);
    expect(VENDRA.seo.description).toMatch(/punto de venta/i);
    expect(VENDRA.seo.title).toMatch(/DIAN/i);
    expect(VENDRA.seo.title).toMatch(/Colombia/i);

    expect(NEXO.seo.title.length).toBeLessThanOrEqual(65);
    expect(NEXO.seo.description.length).toBeLessThanOrEqual(162);
    expect(NEXO.seo.title).toMatch(/talleres/i);
    expect(NEXO.seo.title).toMatch(/software/i);
    expect(NEXO.seo.description).toMatch(/órdenes de trabajo/i);
    expect(NEXO.seo.title).toMatch(/Colombia/i);
  });

  it('links vertical landing pages to SoftwareApplication via @id', () => {
    const wp = webPageAboutSoftwareLd({
      name: 'POS para ferreterías en Colombia | Vendra POS',
      description: 'Sistema POS para ferreterías.',
      path: '/productos/vendra/ferreterias',
      softwarePath: VENDRA.path,
    });
    expect(wp['@type']).toBe('WebPage');
    expect(wp.about).toEqual({ '@id': 'https://www.flightdevco.com/productos/vendra#software' });
    expect(wp.mainEntity).toEqual({ '@id': 'https://www.flightdevco.com/productos/vendra#software' });
  });
});
