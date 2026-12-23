import type { Metadata } from 'next';
import { BUSINESS, LOCALE, SAME_AS, SITE_NAME, SITE_URL } from '@/config';

export const abs = (path: string) => SITE_URL + (path === '/' ? '' : path);
const OG_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: 'FlightDev | Vendra POS y software para empresas en Colombia' };

/** Per-page metadata: unique title, description, canonical, Open Graph and Twitter card. */
export function pageMetadata({ title, description, path, type = 'website', absoluteTitle = false, image }: {
  title: string; description: string; path: string; type?: 'website' | 'article'; absoluteTitle?: boolean; image?: { url: string; alt: string };
}): Metadata {
  const og = image ? { ...OG_IMAGE, ...image } : OG_IMAGE;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    // A page-level openGraph object replaces the root one, so the shared social card is re-attached here.
    openGraph: { title, description, url: path, type, siteName: SITE_NAME, locale: LOCALE, images: [og] },
    twitter: { card: 'summary_large_image', title, description, images: [og.url] },
  };
}

export type BusinessSchemaConfig = {
  siteUrl?: string;
  name?: string;
  email?: string;
  phoneE164?: string;
  locality?: string;
  region?: string;
  country?: string;
  streetAddress?: string;
  postalCode?: string;
  geo?: { latitude: number; longitude: number };
  sameAs?: readonly string[];
  serviceAreas?: readonly { type: 'City' | 'AdministrativeArea' | 'Country'; name: string }[];
};

const toAreaServed = (areas: readonly { type: 'City' | 'AdministrativeArea' | 'Country'; name: string }[]) =>
  areas.map(a => ({ '@type': a.type, name: a.name }));

const toPostalAddress = (cfg: Required<Pick<BusinessSchemaConfig, 'locality' | 'region' | 'country'>> & Pick<BusinessSchemaConfig, 'streetAddress' | 'postalCode'>) => ({
  '@type': 'PostalAddress',
  ...(cfg.streetAddress ? { streetAddress: cfg.streetAddress } : {}),
  addressLocality: cfg.locality,
  addressRegion: cfg.region,
  ...(cfg.postalCode ? { postalCode: cfg.postalCode } : {}),
  addressCountry: cfg.country,
});

// Schema.org builders. Only verified facts: no fabricated ratings, prices, street addresses or reviews.
export function organizationLd(overrides: BusinessSchemaConfig = {}) {
  const siteUrl = (overrides.siteUrl ?? SITE_URL).replace(/\/$/, '');
  const name = overrides.name ?? BUSINESS.name;
  const email = overrides.email ?? BUSINESS.email;
  const phoneE164 = overrides.phoneE164 ?? BUSINESS.phoneE164;
  const sameAs = overrides.sameAs ?? SAME_AS;
  const areas = overrides.serviceAreas ?? BUSINESS.serviceAreas;
  const locality = overrides.locality ?? BUSINESS.locality;
  const region = overrides.region ?? BUSINESS.region;
  const country = overrides.country ?? BUSINESS.country;
  const streetAddress = overrides.streetAddress !== undefined ? overrides.streetAddress : BUSINESS.streetAddress;
  const postalCode = overrides.postalCode !== undefined ? overrides.postalCode : BUSINESS.postalCode;

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': siteUrl + '/#organization',
    name,
    url: siteUrl,
    logo: siteUrl + '/favicon.svg',
    email,
    ...(phoneE164 ? { telephone: phoneE164 } : {}),
    address: toPostalAddress({ locality, region, country, streetAddress, postalCode }),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email,
      ...(phoneE164 ? { telephone: phoneE164 } : {}),
      areaServed: 'CO',
      availableLanguage: ['es'],
    },
    areaServed: toAreaServed(areas),
    ...(sameAs.length ? { sameAs: [...sameAs] } : {}),
  };
}

/**
 * LocalBusiness / ProfessionalService JSON-LD is emitted ONLY when a verified physical streetAddress is configured.
 * Avoids publishing unverified street addresses or triggering Google Rich Results missing-field warnings.
 */
export function localBusinessLd(overrides: BusinessSchemaConfig = {}) {
  const streetAddress = overrides.streetAddress !== undefined ? overrides.streetAddress : BUSINESS.streetAddress;
  if (!streetAddress) return null;

  const siteUrl = (overrides.siteUrl ?? SITE_URL).replace(/\/$/, '');
  const name = overrides.name ?? BUSINESS.name;
  const email = overrides.email ?? BUSINESS.email;
  const phoneE164 = overrides.phoneE164 ?? BUSINESS.phoneE164;
  const sameAs = overrides.sameAs ?? SAME_AS;
  const areas = overrides.serviceAreas ?? BUSINESS.serviceAreas;
  const locality = overrides.locality ?? BUSINESS.locality;
  const region = overrides.region ?? BUSINESS.region;
  const country = overrides.country ?? BUSINESS.country;
  const postalCode = overrides.postalCode !== undefined ? overrides.postalCode : BUSINESS.postalCode;
  const geo = overrides.geo !== undefined ? overrides.geo : BUSINESS.geo;

  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'ProfessionalService'],
    '@id': siteUrl + '/#localbusiness',
    name,
    url: siteUrl,
    image: siteUrl + '/opengraph-image',
    email,
    ...(phoneE164 ? { telephone: phoneE164 } : {}),
    address: toPostalAddress({ locality, region, country, streetAddress, postalCode }),
    ...(geo ? { geo: { '@type': 'GeoCoordinates', latitude: geo.latitude, longitude: geo.longitude } } : {}),
    areaServed: toAreaServed(areas),
    parentOrganization: { '@id': siteUrl + '/#organization' },
    ...(sameAs.length ? { sameAs: [...sameAs] } : {}),
  };
}

export const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': SITE_URL + '/#website',
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: 'es-CO',
  publisher: { '@id': SITE_URL + '/#organization' },
});

export type Crumb = { name: string; path: string };
export const breadcrumbLd = (crumbs: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
});

// `brand` + `alternateName` let Google and AI answers resolve "Vendra", "Vendra POS" and "POS Vendra" to the same product.
export const softwareLd = ({ name, description, path, category, brand, alternateName, featureList, audience, screenshot, startingPriceCop }: {
  name: string; description: string; path: string; category: string; screenshot?: string;
  brand?: string; alternateName?: readonly string[]; featureList?: readonly string[]; audience?: readonly string[];
  startingPriceCop?: number;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': abs(path) + '#software',
  name,
  description,
  url: abs(path),
  applicationCategory: category,
  operatingSystem: 'Web, Android, iOS, Windows, macOS',
  inLanguage: 'es-CO',
  countriesSupported: 'CO',
  areaServed: toAreaServed(BUSINESS.serviceAreas),
  publisher: { '@id': SITE_URL + '/#organization' },
  provider: { '@id': SITE_URL + '/#organization' },
  ...(brand ? { brand: { '@type': 'Brand', name: brand } } : {}),
  ...(alternateName?.length ? { alternateName: [...alternateName] } : {}),
  ...(featureList?.length ? { featureList: [...featureList] } : {}),
  ...(audience?.length ? { audience: audience.map(audienceType => ({ '@type': 'BusinessAudience', audienceType })) } : {}),
  ...(screenshot ? { screenshot: abs(screenshot) } : {}),
  ...(typeof startingPriceCop === 'number' && startingPriceCop > 0
    ? { offers: { '@type': 'Offer', price: startingPriceCop, priceCurrency: 'COP', availability: 'https://schema.org/InStock', url: abs(path) } }
    : {}),
});

export const serviceLd = ({ name, description, path }: { name: string; description: string; path: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name,
  description,
  url: abs(path),
  provider: { '@id': SITE_URL + '/#organization' },
  areaServed: toAreaServed(BUSINESS.serviceAreas),
});

export const articleLd = ({ title, description, path, published }: { title: string; description: string; path: string; published: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title,
  description,
  url: abs(path),
  datePublished: published,
  inLanguage: 'es-CO',
  author: { '@id': SITE_URL + '/#organization' },
  publisher: { '@id': SITE_URL + '/#organization' },
  mainEntityOfPage: abs(path),
});

export const faqLd = (faqs: readonly { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const webPageAboutSoftwareLd = ({ name, description, path, softwarePath }: {
  name: string; description: string; path: string; softwarePath: string;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': abs(path) + '#webpage',
  name,
  description,
  url: abs(path),
  inLanguage: 'es-CO',
  isPartOf: { '@id': SITE_URL + '/#website' },
  about: { '@id': abs(softwarePath) + '#software' },
  mainEntity: { '@id': abs(softwarePath) + '#software' },
});
