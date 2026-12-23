import Scene from '@/components/site/Scene';
import { NEXO } from '@/content/products';
import { FleetTrackMonogram, NexoTallerMonogram } from './NexoMarks';

/** Architectural split showing the verified modules of Nexo Taller and FleetTrack inside one platform. */
export default function NexoModules() {
  return (
    <Scene tone="blanco" id="modulos" labelledBy="modulos-title">
      <div className="flex max-w-3xl flex-col gap-4">
        <h2 id="modulos-title" className="h2">Dos productos, una sola operación</h2>
        <p className="m-0 text-lg leading-snug text-vuelo/75">Empieza por tu taller, por tu flota o activa ambos módulos para que cada mantenimiento quede trazado de punta a punta.</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <div id="modulos-taller" className="flex scroll-mt-24 flex-col gap-6 rounded-[20px] border border-[#d5deea] bg-nube p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 border-b border-[#d5deea] pb-5">
            <div className="flex items-center gap-3">
              <NexoTallerMonogram size={40} />
              <div>
                <h3 className="m-0 font-grotesk text-2xl font-medium tracking-[-.02em] text-vuelo">Nexo Taller</h3>
                <p className="m-0 text-sm text-vuelo/70">Gestión completa del taller automotriz</p>
              </div>
            </div>
            <span className="font-code text-xs text-chispa-profunda">Producto insignia</span>
          </div>

          <dl className="m-0 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {NEXO.tallerModules.map(m => (
              <div key={m.title} className="flex flex-col gap-1 border-t border-[#e3eaf3] pt-4">
                <dt className="font-grotesk text-[15px] font-semibold text-vuelo">{m.title}</dt>
                <dd className="m-0 text-sm leading-relaxed text-vuelo/75">{m.text}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div id="modulos-fleettrack" className="flex scroll-mt-24 flex-col gap-6 rounded-[20px] border border-[#d5deea] bg-nube p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 border-b border-[#d5deea] pb-5">
            <div className="flex items-center gap-3">
              <FleetTrackMonogram size={40} />
              <div>
                <h3 className="m-0 font-grotesk text-2xl font-medium tracking-[-.02em] text-vuelo">FleetTrack</h3>
                <p className="m-0 text-sm text-vuelo/70">Control operativo y económico de flotas</p>
              </div>
            </div>
            <span className="font-code text-xs text-[#1d4ed8]">Por Nexo</span>
          </div>

          <dl className="m-0 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {NEXO.fleetModules.map(m => (
              <div key={m.title} className="flex flex-col gap-1 border-t border-[#e3eaf3] pt-4">
                <dt className="font-grotesk text-[15px] font-semibold text-vuelo">{m.title}</dt>
                <dd className="m-0 text-sm leading-relaxed text-vuelo/75">{m.text}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-auto rounded-[12px] border border-white/10 bg-nexo-noche p-5 text-hueso">
            <p className="m-0 font-code text-xs text-chispa">El puente entre taller y flota</p>
            <p className="m-0 mt-2 text-sm leading-relaxed text-niebla">
              Cuando un vehículo de FleetTrack cumple kilometraje o reporta una novedad, entra directo a Nexo Taller con su placa, historial y costos consolidados.
            </p>
          </div>
        </div>
      </div>
    </Scene>
  );
}
