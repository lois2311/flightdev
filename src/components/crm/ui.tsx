import MorphMark from '@/components/site/MorphMark';
import { NexoSymbol } from '@/components/nexo/NexoMarks';
import VendraLogo from '@/components/vendra/VendraLogo';
import { PIPELINES, type Pipeline } from '@/lib/crm/view';

export const BTN = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-[15px] font-semibold transition-colors disabled:opacity-60';
export const PRIMARY = `${BTN} bg-enlace text-white hover:bg-[#164f9d]`;
export const QUIET = `${BTN} border border-vuelo/20 bg-white hover:bg-vuelo/5`;
export const FIELD = 'min-h-11 w-full rounded-lg border border-vuelo/30 bg-white px-3 py-2 text-base text-vuelo placeholder:text-vuelo/60 sm:text-[15px]';
export const PANEL = 'rounded-xl border border-vuelo/12 bg-white';
export const SOFT = 'text-vuelo/70';
export const LATE = 'text-chispa-profunda';

export function ProductMark({ pipeline, size = 22 }: { pipeline: Pipeline; size?: number }) {
  return (
    <span role="img" aria-label={PIPELINES[pipeline]} title={PIPELINES[pipeline]} className="inline-flex w-7 shrink-0 justify-center">
      {pipeline === 'vendra' ? <VendraLogo variant="symbol" theme="light" size={size} /> : pipeline === 'fleettrack' ? <NexoSymbol size={size} theme="light" /> : <MorphMark brand="flightdev" size={size} fold="#0C2340" />}
    </span>
  );
}

export const Problem = ({ children }: { children?: string }) => (
  <p role="alert" className={children ? 'rounded-lg bg-[#fdece6] px-3 py-2 text-[15px] text-[#8f2f08]' : 'sr-only'}>{children}</p>
);
