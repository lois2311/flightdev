import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import PaperHome from '@/components/home/PaperHome';
import Leporello from '@/components/home/Leporello';
import FlightDevScene from '@/components/home/FlightDevScene';
import HomeClose from '@/components/home/HomeClose';
import Faq from '@/components/site/Faq';
import Scene, { BrandPage } from '@/components/site/Scene';
import { formatDate } from '@/components/blog/PostList';
import { POSTS } from '@/content/posts';
import { NEXO, VENDRA } from '@/content/products';
import { SOFTWARE } from '@/content/services';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'FlightDev | Software para empresas, Vendra POS y Nexo en Colombia',
  description: 'Estudio de software en Manizales. Vendra POS, Nexo para talleres automotrices y flotas (Taller y FleetTrack), y desarrollo de software y automatización para empresas en Colombia.',
  path: '/',
  absoluteTitle: true,
});

// What still stands between a visitor and the quote, in the words of each product's own page.
const DOUBTS = [
  VENDRA.faqs.find(f => f.q.includes('internet')), VENDRA.faqs.find(f => f.q.includes('equipos')), VENDRA.faqs.find(f => f.q.includes('un solo punto')),
  NEXO.faqs.find(f => f.q.includes('solo FleetTrack')), SOFTWARE.faqs.find(f => f.q.includes('cuesta')),
].filter(f => f !== undefined);

// One sheet of paper tells the whole home: the stage, the quote it becomes, what follows, the work already done, and the night
// flight that leads back to the quote.
export default function HomePage() {
  const latest = [...POSTS].sort((a, b) => b.published.localeCompare(a.published)).slice(0, 3);
  return (
    <>
      <PaperHome />
      <BrandPage label="FlightDev">
        <Leporello />
        <FlightDevScene />
        <Faq title="Antes de decidir." items={DOUBTS} tone="nube" ld={false} />
        <Scene tone="nube" labelledBy="blog-t" pad="pb-28 lg:pb-36">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2 id="blog-t" className="font-grotesk text-[clamp(1.7rem,2.6vw,2.4rem)] font-semibold leading-none tracking-[-.03em]">Guías para operar mejor</h2>
              <Link href="/blog" className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-(--accent) underline-offset-4 hover:underline">Ir al blog <ArrowUpRight size={18} aria-hidden="true" /></Link>
            </div>
            <ul className="m-0 list-none border-t border-current/15 p-0 lg:col-span-7">
              {latest.map(p => (
                <li key={p.slug} className="border-b border-current/15">
                  <Link href={`/blog/${p.slug}`} className="block py-5 hover:text-(--accent)">
                    <span className="block text-lg font-semibold leading-snug">{p.title}</span>
                    <time dateTime={p.published} className="mt-1 block text-current/70">{formatDate(p.published)}</time>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Scene>
        <HomeClose />
      </BrandPage>
    </>
  );
}
