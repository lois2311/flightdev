import PageHero from '@/components/site/PageHero';
import { BrandPage } from '@/components/site/Scene';
import AgCleanOpsSection from '@/components/AgCleanOpsSection';
import CtaBand from '@/components/site/CtaBand';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Casos de éxito',
  description: 'Proyectos reales de FlightDev en producción: el sitio de AG Cleaning Service, con cotizador por código postal y reservas con pago para una empresa de limpieza en el norte de Texas.',
  path: '/casos-de-exito',
});

// Only verifiable cases are published. New cases are added here when the client authorizes them.
export default function CasesPage() {
  return (
    <BrandPage label="Casos de éxito">
      <PageHero
        crumbs={[{ name: 'Casos de éxito', path: '/casos-de-exito' }]}
        title={<>Proyectos reales, en producción.</>}
        lead="Aquí publicamos solo proyectos que puedes verificar. Cada caso incluye qué construimos y, cuando el cliente lo permite, el enlace al sistema en funcionamiento."
      />
      <AgCleanOpsSection detailed />
      <CtaBand title="¿Quieres que tu proyecto sea el siguiente caso?" text="Cuéntanos qué necesitas construir y lo revisamos contigo." />
    </BrandPage>
  );
}
