import { track as vercelTrack } from '@vercel/analytics';
import { GA_ID, META_PIXEL_ID } from '@/config';

// One event, three sinks: GA4 and Meta (only after consent) and Vercel (cookieless).
// Params must never carry PII (no names, emails, phones, free text).
export type AnalyticsEvent =
  | 'whatsapp_click'
  | 'contact_click'
  | 'pricing_view'
  | 'product_cta_click'
  | 'view_product'
  | 'form_start'
  | 'form_submit'
  | 'lead_created'
  | 'cta_click';

export type AnalyticsParams = Record<string, string | number | undefined>;

/** Single source of truth for whether cookie-consent tracking (GA4 or Meta Pixel) is active. */
export function hasConsentTracking(gaId = GA_ID, metaPixelId = META_PIXEL_ID): boolean {
  return Boolean(gaId || metaPixelId);
}

const BLOCKED_PII_KEYS = new Set(['email', 'phone', 'name', 'firstName', 'lastName', 'message', 'company']);

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[]; fbq?: (...args: unknown[]) => void }
}

// Meta standard events drive ad optimisation; strictly ONE conversion event (`lead_created`) maps to `Lead`.
const META_EVENT: Partial<Record<AnalyticsEvent, string>> = {
  lead_created: 'Lead',
  view_product: 'ViewContent',
  pricing_view: 'ViewContent',
  whatsapp_click: 'Contact',
  contact_click: 'Contact',
};

/** Remove undefined values and any accidental PII keys before sending analytics events. */
export function sanitizeAnalyticsParams(params: AnalyticsParams = {}): Record<string, string | number> {
  const clean: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || BLOCKED_PII_KEYS.has(key)) continue;
    clean[key] = value;
  }
  return clean;
}

export function track(event: AnalyticsEvent, params: AnalyticsParams = {}) {
  if (typeof window === 'undefined') return;
  const clean = sanitizeAnalyticsParams(params);
  const pagePath = window.location?.pathname ?? '/';

  try {
    window.gtag?.('event', event, { page_path: pagePath, ...clean });
  } catch { /* never block user navigation */ }

  // lead_created reaches Vercel from the server (src/lib/leads/intake.ts): ad blockers can't drop it and spam/duplicates don't count.
  if (event !== 'lead_created') {
    try {
      vercelTrack(event, { page_path: pagePath, ...clean });
    } catch { /* cookieless sink unavailable in test/offline mode */ }
  }

  const meta = META_EVENT[event];
  if (meta) {
    try {
      window.fbq?.('track', meta, { content_name: clean.product ?? clean.label });
    } catch { /* never block user navigation */ }
  }
}

const CONSENT_KEY = 'fd_cookie_consent';
export type Consent = 'granted' | 'denied';

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

export function writeConsent(v: Consent) {
  try { localStorage.setItem(CONSENT_KEY, v); } catch { /* private mode: the choice lasts this page view only */ }
}
