export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://flightdev.dev').replace(/\/$/, '');
export const SITE_NAME = 'FlightDev';
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'hello@flightdev.dev';
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '';
// Official brand profiles (LinkedIn, Instagram, Google Business, Wikidata…). They tie the brand together for Google and AI answers.
export const SAME_AS: string[] = (process.env.NEXT_PUBLIC_SAME_AS ?? '').split(',').map(s => s.trim()).filter(Boolean);
export const LOCALE = 'es_CO';
