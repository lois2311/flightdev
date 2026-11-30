import Link from 'next/link';
import { CATEGORIES, type Post } from '@/content/posts';

export const formatDate = (iso: string) => new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));

/** Editorial list (not cards): category, title, summary, date and reading time. Inherits the scene's colours. */
export default function PostList({ posts, headingLevel = 'h3' }: { posts: Post[]; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  return (
    <ul className="m-0 list-none border-t border-current/15 p-0">
      {posts.map(p => (
        <li key={p.slug} className="border-b border-current/15">
          <Link href={`/blog/${p.slug}`} className="group grid gap-3 py-9 md:grid-cols-12 md:gap-10">
            <span className="font-code text-[11px] uppercase tracking-[.12em] text-(--accent) md:col-span-3">{CATEGORIES[p.category]}</span>
            <div className="flex flex-col gap-2 md:col-span-7">
              <H className="m-0 font-grotesk text-[clamp(1.4rem,2.4vw,2rem)] font-semibold leading-[1.1] tracking-[-.02em] group-hover:text-(--accent)">{p.title}</H>
              <p className="m-0 max-w-[70ch] leading-snug text-current/70">{p.description}</p>
            </div>
            <span className="font-code text-xs tabular-nums text-current/60 md:col-span-2 md:text-right"><time dateTime={p.published}>{formatDate(p.published)}</time> · {p.minutes} min</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
