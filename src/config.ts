export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.flightdevco.com').replace(/\/$/, '');
export const SITE_NAME = 'FlightDev';
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'luisemecasa@flightdevco.com';
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '';

/** Parse and validate comma-separated external profile URLs (http/https only, deduplicated). */
export function parseSameAs(raw: string | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of raw.split(',')) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    try {
      const url = new URL(trimmed);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') continue;
      const normalized = url.toString().replace(/\/$/, '');
      if (!seen.has(normalized)) {
        seen.add(normalized);
        out.push(normalized);
      }
    } catch {
      // Ignore malformed URLs so broken env values never corrupt JSON-LD or footer links.
    }
  }
  return out;
}

// Official brand profiles (LinkedIn, Instagram, Google Business, Wikidata...). They tie the brand together for Google and AI answers.
export const SAME_AS: string[] = parseSameAs(process.env.NEXT_PUBLIC_SAME_AS);

const PROFILE_LABELS: [RegExp, string][] = [
  [/linkedin\.com/i, 'LinkedIn'],
  [/instagram\.com/i, 'Instagram'],
  [/facebook\.com/i, 'Facebook'],
  [/youtube\.com|youtu\.be/i, 'YouTube'],
  [/github\.com/i, 'GitHub'],
  [/x\.com|twitter\.com/i, 'X'],
  [/google\.com|g\.page|maps\.app\.goo\.gl/i, 'Google Business'],
];

export type SocialProfile = { label: string; url: string };
export function toSocialProfiles(urls: readonly string[]): SocialProfile[] {
  return urls.map(url => {
    const match = PROFILE_LABELS.find(([re]) => re.test(url));
    if (match) return { label: match[1], url };
    try {
      return { label: new URL(url).hostname.replace(/^www\./, ''), url };
    } catch {
      return { label: 'Perfil oficial', url };
    }
  });
}

export const SOCIAL_PROFILES: SocialProfile[] = toSocialProfiles(SAME_AS);
export const LOCALE = 'es_CO';

// Sales WhatsApp, international format without + (wa.me). Override with the corporate line when it exists.
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '573155508627').replace(/\D/g, '');
// Voice phone line is opt-in: never assume a WhatsApp number accepts voice calls.
export const BUSINESS_PHONE_DIGITS = (process.env.NEXT_PUBLIC_BUSINESS_PHONE ?? '').replace(/\D/g, '');

/** Format Colombian or international digit strings into readable E.164 display (+57 315 550 8627). */
export function formatPhoneDisplay(digits: string): string {
  const clean = digits.replace(/\D/g, '');
  if (!clean) return '';
  if (clean.startsWith('57') && clean.length === 12) {
    return `+57 ${clean.slice(2, 5)} ${clean.slice(5, 8)} ${clean.slice(8)}`;
  }
  return `+${clean}`;
}

export const BUSINESS_PHONE_E164 = BUSINESS_PHONE_DIGITS ? `+${BUSINESS_PHONE_DIGITS}` : '';
export const BUSINESS_PHONE_DISPLAY = formatPhoneDisplay(BUSINESS_PHONE_DIGITS);

export const waLink = (text: string, number = WHATSAPP_NUMBER) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
// Optional scheduling link (Cal.com, Calendly...) shown after a lead is sent.
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL ?? '';

function parseCoord(raw: string | undefined): number | undefined {
  if (!raw?.trim()) return undefined;
  const n = Number(raw.trim());
  return Number.isFinite(n) ? n : undefined;
}

const geoLat = parseCoord(process.env.NEXT_PUBLIC_GEO_LAT);
const geoLng = parseCoord(process.env.NEXT_PUBLIC_GEO_LNG);

/**
 * Centralized business identity and geographic coverage.
 * Only verified facts live here by default; street address and coordinates are opt-in via env vars.
 */
export const BUSINESS = {
  name: SITE_NAME,
  email: CONTACT_EMAIL,
  phoneE164: BUSINESS_PHONE_E164,
  phoneDisplay: BUSINESS_PHONE_DISPLAY,
  whatsappNumber: WHATSAPP_NUMBER,
  locality: 'Manizales',
  region: 'Caldas',
  country: 'CO',
  countryName: 'Colombia',
  streetAddress: process.env.NEXT_PUBLIC_STREET_ADDRESS?.trim() || undefined,
  postalCode: process.env.NEXT_PUBLIC_POSTAL_CODE?.trim() || undefined,
  geo: geoLat !== undefined && geoLng !== undefined ? { latitude: geoLat, longitude: geoLng } : undefined,
  gbpUrl: parseSameAs(process.env.NEXT_PUBLIC_GBP_URL)[0],
  // Commercial service coverage (does not imply physical offices in each city).
  serviceAreas: [
    { type: 'City' as const, name: 'Manizales' },
    { type: 'AdministrativeArea' as const, name: 'Caldas' },
    { type: 'City' as const, name: 'Villamaría' },
    { type: 'City' as const, name: 'Chinchiná' },
    { type: 'City' as const, name: 'Pereira' },
    { type: 'City' as const, name: 'Dosquebradas' },
    { type: 'AdministrativeArea' as const, name: 'Risaralda' },
    { type: 'City' as const, name: 'Armenia' },
    { type: 'AdministrativeArea' as const, name: 'Quindío' },
    { type: 'Country' as const, name: 'Colombia' },
  ],
} as const;
