export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.flightdevco.com').replace(/\/$/, '');
export const SITE_NAME = 'FlightDev';
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'luisemecasa@flightdevco.com';
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '';
// Official brand profiles (LinkedIn, Instagram, Google Business, Wikidata…). They tie the brand together for Google and AI answers.
export const SAME_AS: string[] = (process.env.NEXT_PUBLIC_SAME_AS ?? '').split(',').map(s => s.trim()).filter(Boolean);
export const LOCALE = 'es_CO';
// Sales WhatsApp, international format without + (wa.me). Override with the corporate line when it exists.
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '573155508627').replace(/\D/g, '');
export const waLink = (text: string, number = WHATSAPP_NUMBER) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
// Optional scheduling link (Cal.com, Calendly…) shown after a lead is sent.
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL ?? '';
