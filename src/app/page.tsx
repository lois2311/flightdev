import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Door from '@/components/home/Door';
import FlightDevScene from '@/components/home/FlightDevScene';
import Scene, { BrandPage } from '@/components/site/Scene';
import ProductPanels from '@/components/site/ProductPanels';
import NextSteps from '@/components/site/NextSteps';
import AgCleanOpsSection from '@/components/AgCleanOpsSection';
import PostList, { formatDate } from '@/components/blog/PostList';
import { POSTS } from '@/content/posts';
import { SOFTWARE } from '@/content/services';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'FlightDev | Software para empresas y Vendra POS en Colombia',
  description: 'Estudio de software en Manizales. Vendra POS, punto de venta con factura electrónica DIAN, FleetTrack Pro y desarrollo de software y automatización para empresas en Colombia.',
  path: '/',
  absoluteTitle: true,
});

// Option A (ADR-005, decision 27): the door splits Vendra and FlightDev; Vendra's home is /productos/vendra and
// scrolling past the door continues into FlightDev's home.
export default function HomePage() {
  const latest = [...POSTS].sort((a, b) => b.published.localeCompare(a.published)).slice(0, 3);
  const [newest] = latest;
  return (
    <>
      <Door />
      <BrandPage label="FlightDev">
        {/* Announcement: a quiet seam under the door, clear of the fixed nav and the split stage. */}
        {newest && (
          <div data-nav-field="dark" className="gutter bg-noche text-sm text-niebla">
            <Link href={`/blog/${newest.slug}`} className="mx-auto block max-w-[1440px] py-3 underline-offset-4 hover:underline">
              En el blog: <span className="font-semibold text-hueso">{newest.title}</span>{' '}
              <time dateTime={newest.published} className="whitespace-nowrap">· {formatDate(newest.published)}</time>
            </Link>
          </div>
        )}
        <FlightDevScene />

        <Scene tone="nube" labelledBy="productos-t" pad="pb-24 lg:pb-32">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <h2 id="productos-t" className="h2 max-w-[14ch]">Productos propios, en producción.</h2>
            <Link href="/productos" className="inline-flex items-center gap-2 font-semibold text-(--accent) underline-offset-4 hover:underline">Ver productos <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <ProductPanels />
        </Scene>

        <AgCleanOpsSection />

        <Scene tone="nube" labelledBy="blog-t">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <h2 id="blog-t" className="h2 max-w-[14ch]">Guías para operar mejor.</h2>
            <Link href="/blog" className="inline-flex items-center gap-2 font-semibold text-(--accent) underline-offset-4 hover:underline">Ir al blog <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <PostList posts={latest} headingLevel="h3" />
        </Scene>

        <NextSteps
          title="¿Por dónde seguimos?"
          steps={[
            { href: SOFTWARE.path, label: 'Tengo un proyecto', text: 'Desarrollo de software y automatización para tu operación.' },
            { href: '/productos', label: 'Busco un producto', text: 'Vendra POS para comercios y FleetTrack Pro para flotas.' },
            { href: '/nosotros', label: 'Quiero conocerlos', text: 'Quiénes somos y cómo trabajamos, desde Manizales.' },
          ]}
        />
      </BrandPage>
    </>
  );
}
