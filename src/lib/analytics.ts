import { track as vercelTrack } from '@vercel/analytics';

// One event, three sinks: GA4 and Meta (only after consent) and Vercel (cookieless). Params must never carry PII (no names, emails, phones, free text).
export type AnalyticsEvent = 'view_product' | 'click_demo' | 'click_contact' | 'form_start' | 'form_submit' | 'lead_created' | 'cta_click';
type Params = Record<string, string | number | undefined>;

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[]; fbq?: (...args: unknown[]) => void }
}

// Meta standard events drive ad optimisation; the rest are not worth a pixel call.
const META_EVENT: Partial<Record<AnalyticsEvent, string>> = { lead_created: 'Lead', view_product: 'ViewContent', click_demo: 'Contact', click_contact: 'Contact' };

export function track(event: AnalyticsEvent, params: Params = {}) {
  window.gtag?.('event', event, { page_path: location.pathname, ...params });
  // lead_created reaches Vercel from the server (src/lib/leads/intake.ts): ad blockers can't drop it and spam/duplicates don't count.
  if (event !== 'lead_created') vercelTrack(event, params);
  const meta = META_EVENT[event];
  if (meta) window.fbq?.('track', meta, { content_name: params.product });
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
