import { articleToolsCopy } from '@/lib/guide/article-tools-copy';
import { AnimationExample } from './animation-example';
import { SizeComparison } from './size-comparison';
import { StoragePriceSteps } from './storage-price-steps';
import type { ReactNode } from 'react';
import { StockFilterBar } from './stock-filter';
import {
  DeliveryHistoryTable,
  DeliveryTimesTable,
  RestockTimeline,
} from './stock-tables';
import { isPageAvailable } from '@/lib/guide/availability';
import { localizeData } from '@/lib/guide/locales/text';

import { getText } from '@/lib/guide/locales/server';
import { languageInfo } from '@/lib/guide/locales/config';
import Link from 'next/link';
import {
  ChinaPriceDetail,
  HongKongPriceDetail,
  PriceTable,
  SpecsTable,
} from './product-tables';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import { guideSource, newsSource } from '@/lib/guide/source';
import { copy } from '@/lib/guide/copy';
import {
  breadcrumbJsonLd,
  checkedNote,
  faqPageJsonLd,
  homeGuideLink,
  regionCrumbName,
  regionProductJsonLd,
  showRelatedGuides,
} from '@/lib/guide/structured-data';
import {
  localPath,
  pageMetadata,
  siteUrl,
  canIndex,
  type Language,
} from '@/lib/guide/site';

function localizeInternalHref(locale: Language, href: string) {
  // en/zh already write locale prefixes by hand when needed; leave them as-is.
  if (locale === 'en' || locale === 'zh') return href;
  const unprefixed = href.replace(/^\/(en|zh|es|ru|ko|ja)(?=\/|$)/, '') || '/';
  const pathOnly = unprefixed.split(/[?#]/, 1)[0] || '/';
  // English-only pages such as /stock must keep an unprefixed href.
  return isPageAvailable(pathOnly, locale)
    ? localPath(locale, unprefixed)
    : unprefixed;
}

function JsonLd({ data }: { data: { '@type': string } }) {
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: Trusted JSON-LD with escaped HTML delimiters.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\u003c'),
      }}
    />
  );
}

function PriceRegionPages({ locale }: { locale: Language }) {
  return (
    <section className="price-region-pages">
      <h2>Prices by region</h2>
      <nav aria-label="Prices by region">
        <Link href={localPath(locale, '/price/hong-kong')}>
          iPhone Duo Hong Kong price
        </Link>
        <Link href={localPath(locale, '/price/china-price')}>
          iPhone Duo China price
        </Link>
      </nav>
    </section>
  );
}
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
  lead,
  className,
}: {
  locale: Language;
  slug: string;
  isNews?: boolean;
  // Rendered directly under the H1 in place of the summary paragraph.
  lead?: ReactNode;
  className?: string;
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
  const headline = page.data.headline || page.data.title;
  const path = `${isNews ? '/news' : ''}/${slug}`;
  const related = ['price', 'release-date', 'specs', 'buying-guide']
    .filter((s) => s !== slug)
    .slice(0, 3)
    .map((s) => guideSource.getPage([s], locale))
    .filter((p) => p !== undefined);
  const faq = page.data.faq;
  const offerRegion = page.data.offerRegion;
  const breadcrumbParent = page.data.breadcrumbParent;
  const crumbName = regionCrumbName(slug) || headline;
  const schema = {
    '@context': 'https://schema.org',
    '@type': isNews ? 'NewsArticle' : 'Article',
    headline,
    description: page.data.summary,
    datePublished: `${page.data.date}T00:00:00+08:00`,
    dateModified: page.data.reviewedAt || page.data.date,
    inLanguage: languageInfo[locale].tag,
    author: { '@type': 'Organization', name: 'iPhone Duo Guide' },
    mainEntityOfPage: new URL(localPath(locale, path), siteUrl).href,
  };
  const jsonLd = [
    schema,
    ...(faq ? [faqPageJsonLd(faq)] : []),
    ...(offerRegion ? [regionProductJsonLd(offerRegion)] : []),
    ...(breadcrumbParent ? [breadcrumbJsonLd(path, crumbName)] : []),
  ];
  const showCheckedNote =
    Boolean(breadcrumbParent || offerRegion) || slug === 'emulator';
  return (
    <main
      id="main"
      className={className ? `article-main ${className}` : 'article-main'}
    >
      {canIndex &&
        jsonLd.map((data) => <JsonLd data={data} key={data['@type']} />)}
      <Link
        className="back-link"
        href={localPath(locale, isNews ? '/news' : '/')}
      >
        <ArrowLeft size={15} />
        {isNews ? c.news : c.back}
      </Link>
      <header className="article-header">
        {breadcrumbParent && (
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href={localPath(locale, '/')}>Home</Link>
            <span aria-hidden="true"> › </span>
            <Link href={localPath(locale, breadcrumbParent)}>
              iPhone Duo price
            </Link>
            <span aria-hidden="true"> › </span>
            <span>{crumbName}</span>
          </nav>
        )}
        <p className="eyebrow">{page.data.section}</p>
        <h1>{headline}</h1>
        {lead ?? <p className="article-deck">{page.data.summary}</p>}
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
        {slug === 'price' &&
          (locale === 'en' || isPageAvailable('/price/hong-kong', locale)) && (
            <PriceRegionPages locale={locale} />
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
              HongKongPriceDetail,
              ChinaPriceDetail,
              SpecsTable: () => <SpecsTable locale={locale} />,
              StockFilterBar,
              DeliveryTimesTable,
              RestockTimeline,
              DeliveryHistoryTable,
              a: ({ href, children, ...props }) =>
                href?.startsWith('/') ? (
                  <Link
                    href={localizeInternalHref(locale, href)}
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
          {faq && (
            <section id="faq">
              <h2>FAQ</h2>
              {faq.map((item) => (
                <div key={item.q}>
                  <h3>{item.q}</h3>
                  <p>{item.a}</p>
                </div>
              ))}
            </section>
          )}
        </article>
      </div>
      {showRelatedGuides(slug, offerRegion) && (
        <section className="related-section">
          <h2>{c.related}</h2>
          <div className="related-grid">
            {related.map((p) => (
              <Link
                href={localPath(locale, `/${p.slugs.join('/')}`)}
                key={p.url}
              >
                <span className="eyebrow">{p.data.section}</span>
                <h3>{p.data.headline || p.data.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
      {showCheckedNote && (
        <p className="checked-note">
          {checkedNote}{' '}
          <Link href={localPath(locale, '/')}>{homeGuideLink}</Link>
        </p>
      )}
    </main>
  );
}
