import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { newsSource } from '@/lib/guide/source';
import { copy } from '@/lib/guide/copy';
import { localPath, pageMetadata, type Language } from '@/lib/guide/site';
type Props = { params: Promise<{ locale: Language }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(
    locale,
    '/news',
    copy[locale].news,
    copy[locale].newsIntro
  );
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  const c = copy[locale];
  return (
    <main id="main" className="news-main">
      <header className="news-header">
        <p className="eyebrow">IPHONE DUO GUIDE</p>
        <h1>{c.news}</h1>
        <p>{c.newsIntro}</p>
      </header>
      <div className="news-list">
        {newsSource.getPages(locale).map((p) => (
          <Link
            href={localPath(locale, `/news/${p.slugs.join('/')}`)}
            key={p.url}
          >
            <div className="news-list-art" aria-hidden="true">
              Duo.
            </div>
            <div>
              <p className="eyebrow">
                {p.data.section} · {p.data.date}
              </p>
              <h2>{p.data.title}</h2>
              <p>{p.data.summary}</p>
              <ArrowUpRight size={24} />
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
