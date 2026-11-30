import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/site/Breadcrumbs';
import JsonLd from '@/components/site/JsonLd';
import CtaBand from '@/components/site/CtaBand';
import Scene, { BrandPage } from '@/components/site/Scene';
import PostList, { formatDate } from '@/components/blog/PostList';
import { CATEGORIES, POSTS, postBySlug, type Block } from '@/content/posts';
import { articleLd, pageMetadata } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map(p => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const post = postBySlug((await params).slug);
  if (!post) return {};
  return pageMetadata({ title: post.title, description: post.description, path: `/blog/${post.slug}`, type: 'article' });
}

function render(b: Block, i: number) {
  if ('h2' in b) return <h2 key={i}>{b.h2}</h2>;
  if ('ul' in b) return <ul key={i}>{b.ul.map(li => <li key={li}>{li}</li>)}</ul>;
  return <p key={i}>{b.p}</p>;
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  const path = `/blog/${post.slug}`;
  const more = POSTS.filter(p => p.slug !== post.slug).slice(0, 2);

  return (
    <BrandPage label="Blog">
      <JsonLd data={articleLd({ title: post.title, description: post.description, path, published: post.published })} />
      <Scene tone="nube" pad="pb-24 pt-32 lg:pt-44">
        <article className="mx-auto flex max-w-[760px] flex-col gap-8">
          <Breadcrumbs items={[{ name: 'Blog', path: '/blog' }, { name: post.title, path }]} />
          <header className="flex flex-col gap-5 border-b border-current/15 pb-8">
            <span className="eyebrow">{CATEGORIES[post.category]}</span>
            <h1 className="m-0 font-grotesk text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[.95] tracking-[-.04em] [text-wrap:balance]">{post.title}</h1>
            <p className="m-0 text-xl leading-snug text-current/75">{post.description}</p>
            <span className="font-code text-xs tabular-nums text-current/60">FlightDev · <time dateTime={post.published}>{formatDate(post.published)}</time> · {post.minutes} min de lectura</span>
          </header>
          <div className="prose-fd">{post.body.map(render)}</div>
          <Link href={post.related.href} className="btn btn-secondary w-fit">{post.related.label}</Link>
        </article>
      </Scene>
      {more.length > 0 && (
        <Scene tone="blanco" labelledBy="mas">
          <h2 id="mas" className="h2">Sigue leyendo.</h2>
          <div className="mt-12"><PostList posts={more} /></div>
        </Scene>
      )}
      <CtaBand title="¿Quieres aplicarlo en tu empresa?" text="Cuéntanos tu caso y te respondemos con una recomendación concreta." />
    </BrandPage>
  );
}
