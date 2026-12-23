import Image from 'next/image';
import { Check } from 'lucide-react';
import Scene from '@/components/site/Scene';
import recepcionImg from '@/content/media/nexo/recepcion-bahia.jpeg';
import diagnosticoImg from '@/content/media/nexo/diagnostico-elevador.jpeg';
import entregaImg from '@/content/media/nexo/entrega-llaves.jpeg';

const ACTS = [
  {
    stage: 'Recepción en bahía',
    title: 'Recibes el vehículo con fotos y mapa de daños',
    text: 'Desde una tablet junto al carro registras placa, kilometraje, nivel de combustible y fotos anotadas. La orden de trabajo queda abierta al instante y sin papeles perdidos.',
    proof: ['Inspección visual con fotos anotadas', 'Historial automático por placa', 'Botones táctiles para trabajar en bahía'],
    image: recepcionImg,
    alt: 'Asesor de servicio con camisa Nexo registrando un vehículo en bahía con tablet',
    objectPos: 'object-[50%_18%]',
  },
  {
    stage: 'Diagnóstico y aprobación',
    title: 'Cotizas con evidencia y el cliente aprueba por WhatsApp',
    text: 'El técnico registra hallazgos en elevador y descuenta repuestos del inventario. Envías la cotización por enlace directo para que tu cliente revise las fotos y apruebe desde su celular.',
    proof: ['Aprobación digital sin crear cuenta', 'Control de inventario y mano de obra', 'Mantenimiento de flotas directo desde FleetTrack'],
    image: diagnosticoImg,
    alt: 'Técnico con guantes negros y tablet realizando diagnóstico en elevador con el logo de Nexo detrás',
    objectPos: 'object-[50%_20%]',
  },
  {
    stage: 'Entrega y seguimiento',
    title: 'Entregas llaves, facturas ante la DIAN y aseguras el regreso',
    text: 'Al cerrar la orden emites factura electrónica DIAN, registras el pago en caja o cartera y activas la encuesta de entrega. El CRM recuerda automáticamente el próximo mantenimiento.',
    proof: ['Factura electrónica DIAN y control de caja', 'Comparación visual ingreso vs. entrega', 'Recordatorios automáticos de mantenimiento por WhatsApp'],
    image: entregaImg,
    alt: 'Asesora de servicio con chaqueta Nexo entregando las llaves del vehículo al cliente',
    objectPos: 'object-[50%_18%]',
  },
] as const;

/** Real-world workshop journey using the Nexo photographic assets. */
export default function NexoJourney() {
  return (
    <Scene tone="nube" id="recorrido" labelledBy="recorrido-title">
      <div className="flex max-w-3xl flex-col gap-4">
        <h2 id="recorrido-title" className="h2">Del ingreso a la entrega, sin cabos sueltos</h2>
        <p className="m-0 text-lg leading-snug text-vuelo/75">Cada vehículo deja rastro claro desde que entra a la bahía hasta que vuelve por su próximo mantenimiento.</p>
      </div>

      <div className="mt-12 flex flex-col gap-8">
        {ACTS.map((act, index) => {
          const reversed = index % 2 === 1;
          return (
            <article key={act.stage} className="grid items-center gap-8 overflow-hidden rounded-[20px] border border-[#d5deea] bg-white p-4 sm:p-6 lg:grid-cols-12 lg:gap-12">
              <div className={`overflow-hidden rounded-[12px] border border-[#e3eaf3] bg-nexo-noche lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                <Image
                  src={act.image}
                  alt={act.alt}
                  sizes="(min-width: 1024px) 620px, 92vw"
                  className={`aspect-[4/3] w-full object-cover ${act.objectPos}`}
                />
              </div>

              <div className={`flex flex-col gap-4 px-2 py-2 sm:px-4 lg:col-span-6 ${reversed ? 'lg:order-1' : ''}`}>
                <h3 className="m-0 font-grotesk text-[clamp(1.6rem,2.6vw,2.25rem)] font-medium leading-[1.1] tracking-[-.02em] text-vuelo">{act.title}</h3>
                <p className="m-0 font-code text-xs text-chispa-profunda">{act.stage}</p>
                <p className="m-0 text-base leading-relaxed text-vuelo/75 sm:text-lg">{act.text}</p>
                <ul className="m-0 mt-2 flex list-none flex-col gap-3 border-t border-[#e3eaf3] p-0 pt-4 text-sm text-vuelo sm:text-[15px]">
                  {act.proof.map(item => (
                    <li key={item} className="flex items-start gap-3">
                      <Check size={16} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0 text-vuelo/55" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </Scene>
  );
}
