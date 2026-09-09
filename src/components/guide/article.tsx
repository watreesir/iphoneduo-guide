import Link from 'next/link';
import { PriceTable, SpecsTable } from './product-tables';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { guideSource, newsSource } from '@/lib/guide/source';
import { copy } from '@/lib/guide/copy';
import {
  localPath,
  pageMetadata,
  siteUrl,
  canIndex,
  type Language,
} from '@/lib/guide/site';
export function articleMetadata(locale: string, slug: string, isNews = false) {
  const page = (isNews ? newsSource : guideSource).getPage(
    slug.split('/'),
    locale
  );
  if (!page) notFound();
  return pageMetadata(
    locale,
    `${isNews ? '/news' : ''}/${slug}`,
    page.data.title,
    page.data.summary
  );
}
export function Article({
  locale,
  slug,
  isNews = false,
}: {
  locale: Language;
  slug: string;
  isNews?: boolean;
}) {
  const page = (isNews ? newsSource : guideSource).getPage(
    slug.split('/'),
    locale
  );
  if (!page) notFound();
  const c = copy[locale];
  const Body = page.data.body;
  const path = `${isNews ? '/news' : ''}/${slug}`;
  const related = ['price', 'release-date', 'specs', 'buying-guide']
    .filter((s) => s !== slug)
    .slice(0, 3)
    .map((s) => guideSource.getPage([s], locale))
    .filter((p) => p !== undefined);
  const schema = {
    '@context': 'https://schema.org',
    '@type': isNews ? 'NewsArticle' : 'Article',
    headline: page.data.title,
    description: page.data.summary,
    datePublished: `${page.data.date}T00:00:00+08:00`,
    dateModified: page.data.reviewedAt || page.data.date,
    inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
    author: { '@type': 'Organization', name: 'iPhone Duo Guide' },
    mainEntityOfPage: new URL(localPath(locale, path), siteUrl).href,
  };
  return (
    <main id="main" className="article-main">
      {canIndex && (
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Trusted JSON-LD with escaped HTML delimiters.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, '\u003c'),
          }}
        />
      )}
      <Link
        className="back-link"
        href={localPath(locale, isNews ? '/news' : '/')}
      >
        <ArrowLeft size={15} />
        {isNews ? c.news : c.back}
      </Link>
      <header className="article-header">
        <p className="eyebrow">{page.data.section}</p>
        <h1>{page.data.title}</h1>
        <p className="article-deck">{page.data.summary}</p>
        <div className="article-byline">
          <span>iPhone Duo Guide</span>
          <time dateTime={page.data.reviewedAt || page.data.date}>
            {locale === 'zh' ? '更新于 ' : 'Updated '}
            {new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              ...(page.data.reviewedAt && {
                hour: '2-digit' as const,
                minute: '2-digit' as const,
                timeZoneName: 'short' as const,
              }),
              timeZone: locale === 'zh' ? 'Asia/Shanghai' : 'UTC',
            }).format(
              new Date(page.data.reviewedAt || `${page.data.date}T00:00:00Z`)
            )}
          </time>
        </div>
      </header>
      {page.data.correction && (
        <p className="correction-note">{page.data.correction}</p>
      )}
      <div className="article-grid">
        <aside className="article-aside">
          <p className="eyebrow">{c.onpage}</p>
          <nav aria-label={c.onpage}>
            {page.data.toc.map((item) => (
              <a href={item.url} key={item.url}>
                {item.title}
              </a>
            ))}
          </nav>
        </aside>
        <article className="prose">
          <Body
            components={{
              PriceTable: () => <PriceTable locale={locale} />,
              SpecsTable: () => <SpecsTable locale={locale} />,
              a: ({ href, children, ...props }) =>
                href?.startsWith('/') ? (
                  <Link href={href} {...props}>
                    {children}
                  </Link>
                ) : (
                  <a href={href} {...props}>
                    {children}
                  </a>
                ),
              table: ({ children, ...props }) => (
                <section
                  className="table-scroll"
                  // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll wide tables.
                  tabIndex={0}
                  aria-label={locale === 'zh' ? '数据表格' : 'Data table'}
                >
                  <table {...props}>{children}</table>
                </section>
              ),
            }}
          />
        </article>
      </div>
      {!['about', 'privacy', 'editorial-policy'].includes(slug) && (
        <section className="related-section">
          <h2>{c.related}</h2>
          <div className="related-grid">
            {related.map((p) => (
              <Link
                href={localPath(locale, `/${p.slugs.join('/')}`)}
                key={p.url}
              >
                <span className="eyebrow">{p.data.section}</span>
                <h3>{p.data.title}</h3>
                <ArrowUpRight size={22} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
