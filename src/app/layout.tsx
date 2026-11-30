import type { Metadata, Viewport } from 'next';
import { Figtree, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import BrandNav from '@/components/site/BrandNav';
import SiteFooter from '@/components/site/SiteFooter';
import ClientFx from '@/components/site/ClientFx';
import Analytics from '@/components/site/Analytics';
import { Analytics as VercelAnalytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import JsonLd from '@/components/site/JsonLd';
import WhatsAppButton from '@/components/site/WhatsAppButton';
import { LOCALE, SITE_NAME, SITE_URL } from '@/config';
import { organizationLd, websiteLd } from '@/lib/seo';
import './globals.css';

// Vendra's official type (vendra-content/brand/vendra/docs/VENDRA_BRAND_SYSTEM.md), shared by the whole site since direction v4.
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' });
const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree', display: 'swap' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'FlightDev | Vendra POS y software para empresas en Colombia', template: '%s | FlightDev' },
  description: 'FlightDev crea Vendra POS, el punto de venta que separa vender de cobrar, y FleetTrack Pro, y desarrolla software y automatizaciones para empresas en Colombia.',
  applicationName: SITE_NAME,
  icons: { icon: '/favicon.svg' },
  openGraph: { siteName: SITE_NAME, locale: LOCALE, type: 'website' },
  twitter: { card: 'summary_large_image' },
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION } : undefined,
  },
};

export const viewport: Viewport = { themeColor: '#0A1428' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" className={`${grotesk.variable} ${figtree.variable} ${jetbrains.variable}`}>
      <body>
        <a href="#contenido" className="sr-only z-[70] rounded-xl bg-noche px-4 py-2 font-semibold text-hueso focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Saltar al contenido</a>
        <JsonLd data={[organizationLd(), websiteLd()]} />
        <BrandNav />
        <main id="contenido">{children}</main>
        <SiteFooter />
        <ClientFx />
        <WhatsAppButton />
        <Analytics />
        {/* Cookieless and aggregated: runs without the consent banner. */}
        <VercelAnalytics />
        {/* Real-user Core Web Vitals (LCP, INP, CLS): the same field data Google ranks on. */}
        <SpeedInsights />
      </body>
    </html>
  );
}
