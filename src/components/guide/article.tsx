import { articleToolsCopy } from '@/lib/guide/article-tools-copy';
import { AnimationExample } from './animation-example';
import { SizeComparison } from './size-comparison';
import { StoragePriceSteps } from './storage-price-steps';
import { isPageAvailable } from '@/lib/guide/availability';
import { localizeData } from '@/lib/guide/locales/text';
import { getPageFaqs } from '@/lib/guide/faqs';
import { organizationId, websiteId } from '@/lib/guide/json-ld';

import { getText } from '@/lib/guide/locales/server';
import { languageInfo } from '@/lib/guide/locales/config';
import Link from 'next/link';
import { PriceTable, SpecsTable } from './product-tables';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import { guideSource, newsSource } from '@/lib/guide/source';
import { copy } from '@/lib/guide/copy';
import {
  localPath,
  pageMetadata,
  pageUrl,
  canIndex,
  type Language,
} from '@/lib/guide/site';
import { GuideFaq } from './guide-faq';
import { PriceDirectAnswer } from './price-direct-answer';
export function articleMetadata(locale: string, slug: string, isNews = false) {
  const page = (isNews ? newsSource : guideSource).getPage(
    slug.split('/'),
    locale
  );
  if (!page || !isPageAvailable(`${isNews ? '/news' : ''}/${slug}`, locale))
    notFound();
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
  const t = getText(locale);

  const page = (isNews ? newsSource : guideSource).getPage(
    slug.split('/'),
    locale
  );
  if (!page || !isPageAvailable(`${isNews ? '/news' : ''}/${slug}`, locale))
    notFound();
  const c = localizeData(t, copy[locale === 'zh' ? 'zh' : 'en']);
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
    inLanguage: languageInfo[locale].tag,
    author: { '@type': 'Organization', name: 'iPhone Duo Guide' },
    publisher: { '@id': organizationId },
    isPartOf: { '@id': websiteId },
    mainEntityOfPage: pageUrl(locale, path),
  };
  const faqs = isNews ? [] : getPageFaqs(slug, locale, t);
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
        {slug === 'price' && <PriceDirectAnswer locale={locale} />}
        {slug === 'price' && (
          <nav
            className="price-region-links"
            aria-label={
              locale === 'zh' ? '选择价格地区' : t('Choose a price region')
            }
          >
            <a href="#hong-kong">
              {locale === 'zh' ? '香港价格' : t('Hong Kong prices')}
            </a>
            <a href="#china">
              {locale === 'zh' ? '国行价格' : t('China prices')}
            </a>
            <a href="#compare">
              {locale === 'zh' ? '各地对比' : t('Compare regions')}
            </a>
          </nav>
        )}
        <div className="article-byline">
          <span>iPhone Duo Guide</span>
          <time dateTime={page.data.reviewedAt || page.data.date}>
            {locale === 'zh' ? '更新于 ' : t('Updated ')}
            {new Intl.DateTimeFormat(languageInfo[locale].format, {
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
              SizeComparison: () => (
                <SizeComparison
                  copy={articleToolsCopy[locale]}
                  numberLocale={languageInfo[locale].format}
                />
              ),
              AnimationExample: () => (
                <AnimationExample
                  copy={articleToolsCopy[locale]}
                  locale={locale}
                />
              ),
              StoragePriceSteps: () => (
                <StoragePriceSteps
                  copy={articleToolsCopy[locale]}
                  numberLocale={languageInfo[locale].format}
                />
              ),
              PriceTable: () => <PriceTable locale={locale} />,
              HongKongPrices: () => <PriceTable locale={locale} region="hkd" />,
              ChinaPrices: () => <PriceTable locale={locale} region="cny" />,
              SpecsTable: () => <SpecsTable locale={locale} />,
              a: ({ href, children, ...props }) =>
                href?.startsWith('/') ? (
                  <Link
                    href={
                      locale !== 'en' && locale !== 'zh'
                        ? localPath(
                            locale,
                            href.replace(
                              /^\/(en|zh|es|ru|ko|ja)(?=\/|$)/,
                              ''
                            ) || '/'
                          )
                        : href
                    }
                    {...props}
                  >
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
                  aria-label={locale === 'zh' ? '数据表格' : t('Data table')}
                >
                  <table {...props}>{children}</table>
                </section>
              ),
            }}
          />
        </article>
      </div>
      {faqs.length > 0 && (
        <GuideFaq
          locale={locale}
          items={faqs}
          pageUrl={pageUrl(locale, path)}
        />
      )}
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
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
