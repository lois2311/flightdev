'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { GA_ID, META_PIXEL_ID } from '@/config';
import { hasConsentTracking, readConsent, writeConsent, type Consent } from '@/lib/analytics';

export const CONSENT_RESET_EVENT = 'fd-consent-reset';

// GA honours this flag immediately, so revoking consent stops collection without waiting for a reload.
const setGaDisabled = (off: boolean) => { if (GA_ID) (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = off; };

function clearTrackingCookies() {
  const parts = location.hostname.split('.');
  const domains = ['', ...parts.map((_, i) => '; domain=.' + parts.slice(i).join('.'))];
  for (const name of document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^_(ga|fbp|fbc)/.test(n))) {
    for (const d of domains) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
  }
}

/** GA4 and the Meta Pixel load only when configured AND the visitor accepted analytics cookies. No ids → no banner, no cookies. */
export default function Analytics() {
  const [consent, setConsent] = useState<Consent | null | 'loading'>('loading');
  const pathname = usePathname();

  // The pixel's init fires the first PageView; client-side navigations need their own (GA4 tracks history changes by itself).
  useEffect(() => { window.fbq?.('track', 'PageView'); }, [pathname]);

  useEffect(() => {
    setConsent(readConsent());
    const reset = () => { setGaDisabled(true); setConsent(null); };
    window.addEventListener(CONSENT_RESET_EVENT, reset);
    return () => window.removeEventListener(CONSENT_RESET_EVENT, reset);
  }, []);

  if (!hasConsentTracking() || consent === 'loading') return null;
  const choose = (c: Consent) => {
    writeConsent(c);
    setGaDisabled(c === 'denied');
    if (c === 'denied' && (window.gtag || window.fbq)) {
      // GA or the pixel was running in this page: drop its cookies and reload so its script is gone too.
      clearTrackingCookies();
      location.reload();
      return;
    }
    setConsent(c);
  };

  if (consent === 'granted') {
    return (
      <>
        {GA_ID && <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)},{anonymize_ip:true});`}
          </Script>
        </>}
        {META_PIXEL_ID && (
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(META_PIXEL_ID)});fbq('track','PageView');`}
          </Script>
        )}
      </>
    );
  }
  if (consent === 'denied') return null;

  return (
    <div role="dialog" aria-live="polite" aria-label="Preferencias de cookies"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-[720px] flex-wrap items-center gap-4 scene-dark rounded-2xl border border-white/10 bg-noche/90 p-4 text-sm text-hueso/80 shadow-[0_20px_50px_-20px_rgba(0,0,0,.7)] backdrop-blur-xl sm:p-5">
      <p className="m-0 min-w-[240px] flex-1 leading-relaxed">
        Usamos cookies de analítica para entender qué páginas son útiles. No las activamos sin tu permiso.{' '}
        <Link href="/politica-de-cookies" className="text-(--accent) underline underline-offset-2">Política de cookies</Link>
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => choose('denied')} className="btn btn-secondary cursor-pointer text-hueso">Rechazar</button>
        <button type="button" onClick={() => choose('granted')} className="btn btn-primary cursor-pointer">Aceptar</button>
      </div>
    </div>
  );
}
