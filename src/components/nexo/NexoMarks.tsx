/** Official Nexo, Nexo Taller, and FleetTrack SVG marks copied directly from src/nexo/design-system/Nexo/assets. */

export function NexoSymbol({ size = 26, theme = 'dark', className = '' }: { size?: number; theme?: 'dark' | 'light'; className?: string }) {
  const pillar = theme === 'dark' ? '#EEF2F7' : '#0C2340';
  const lane = theme === 'dark' ? '#0A1A30' : '#EEF2F7';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={`shrink-0 ${className}`}>
      <polygon points="14,10 36,10 36,90 14,90" fill={pillar} />
      <polygon points="64,10 86,10 86,90 64,90" fill={pillar} />
      <polygon points="36,10 64,54 64,90 36,46" fill="#FF6B2C" />
      <line x1="37.68" y1="30.64" x2="42.72" y2="38.56" stroke={lane} strokeWidth="3.2" strokeLinecap="butt" />
      <line x1="47.48" y1="46.04" x2="52.52" y2="53.96" stroke={lane} strokeWidth="3.2" strokeLinecap="butt" />
      <line x1="57.28" y1="61.44" x2="62.32" y2="69.36" stroke={lane} strokeWidth="3.2" strokeLinecap="butt" />
    </svg>
  );
}

export function NexoTallerMonogram({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect x="0" y="0" width="64" height="64" rx="14" fill="#FF6B2C" />
      <polygon points="12,14 52,14 46,22 18,22" fill="#0A1A30" />
      <rect x="28" y="22" width="8" height="28" fill="#0A1A30" />
      <circle cx="48" cy="50" r="3.5" fill="#0A1A30" />
    </svg>
  );
}

export function FleetTrackMonogram({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="64" height="64" rx="14" fill="#2563EB" />
      <rect x="16" y="14" width="8" height="36" fill="#FFFFFF" />
      <path d="M 16 14 L 48 14 L 40 22 L 24 22 Z" fill="#FFFFFF" />
      <path d="M 16 28 L 40 28 L 34 35 L 24 35 Z" fill="#FFFFFF" />
      <circle cx="48" cy="50" r="3.5" fill="#FFFFFF" />
    </svg>
  );
}

export function NexoLogo({ variant = 'horizontal', theme = 'dark', height = 34, className = '' }: {
  variant?: 'horizontal' | 'endorsed'; theme?: 'dark' | 'light'; height?: number; className?: string;
}) {
  const file = variant === 'endorsed'
    ? theme === 'dark' ? '/nexo/nexo-logo-endorsed-reverse.svg' : '/nexo/nexo-logo-endorsed.svg'
    : theme === 'dark' ? '/nexo/nexo-logo-horizontal-reverse.svg' : '/nexo/nexo-logo-horizontal.svg';
  const alt = variant === 'endorsed' ? 'nexo by flightdev' : 'nexo';
  return <img src={file} alt={alt} style={{ height }} className={`w-auto select-none ${className}`} />;
}

export function NexoTallerLogo({ theme = 'dark', height = 34, className = '' }: { theme?: 'dark' | 'light'; height?: number; className?: string }) {
  return (
    <img src={theme === 'dark' ? '/nexo/nexo-taller-logo-reverse.svg' : '/nexo/nexo-taller-logo.svg'} alt="Nexo Taller"
      width={Math.round(height * 4.8)} height={height} className={`select-none ${className}`} />
  );
}
