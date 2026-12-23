import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const config: NextConfig = {
  poweredByHeader: false,
  // The project pins TypeScript 7 (native compiler, no JS API). `npm run build` runs `tsc --noEmit` first, so Next skips its own check.
  typescript: { ignoreBuildErrors: true },
  // Pages retired in direction v4 (phase 3): their content lives in /productos and /blog.
  async redirects() {
    return [
      { source: '/soluciones', destination: '/productos', permanent: true },
      { source: '/recursos', destination: '/blog', permanent: true },
      { source: '/v4', destination: '/', permanent: false },
      // Short link for word of mouth, cards and WhatsApp: flightdevco.com/vendra and /nexo.
      { source: '/vendra', destination: '/productos/vendra', permanent: true },
      { source: '/nexo', destination: '/productos/nexo', permanent: true },
      // FleetTrack now lives inside Nexo alongside Nexo Taller.
      { source: '/productos/fleettrack', destination: '/productos/nexo', permanent: true },
      // Short legal URLs registered with Meta (WhatsApp Tech Provider).
      { source: '/politica-de-privacidad', destination: '/privacidad', permanent: true },
    ];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // The home's film frames never change under the same folder: a new film goes in the next one (/papel/v3).
      { source: '/papel/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
};

export default config;
