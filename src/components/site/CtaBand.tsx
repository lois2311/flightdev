import Cta from '../ui/Cta';
import Scene from './Scene';

/** Closing call to action: one big line, one primary action. */
export default function CtaBand({ title, text, href = '/contacto', label = 'Cuéntanos tu proyecto', product }: {
  title: string; text: string; href?: string; label?: string; product?: string;
}) {
  return (
    <Scene tone="noche" labelledBy="cierre-t">
      <div className="grid items-end gap-10 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-8">
          <h2 id="cierre-t" className="m-0 font-grotesk text-[clamp(2.6rem,5.6vw,5.8rem)] font-semibold leading-[.92] tracking-[-.045em] [text-wrap:balance]">{title}</h2>
          <p className="m-0 max-w-[52ch] text-lg leading-snug text-current/75">{text}</p>
        </div>
        <div className="lg:col-span-4 lg:justify-self-end"><Cta href={href} label={label} track={product ? 'product_cta_click' : 'contact_click'} product={product} /></div>
      </div>
    </Scene>
  );
}
