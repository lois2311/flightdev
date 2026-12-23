/** Official FlightDev logo (vendra-content/brand/flightdev; it only exists as PNG, cropped here to its ink, 5:1). */
export default function FlightDevLogo({ theme = 'light', height = 28, className = '' }: { theme?: 'light' | 'dark'; height?: number; className?: string }) {
  return (
    <img src={theme === 'dark' ? '/brand/flightdev-logo-reverse.webp' : '/brand/flightdev-logo.webp'} alt="flightdev"
      width={height * 5} height={height} className={`select-none ${className}`} />
  );
}
