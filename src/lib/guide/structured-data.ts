import { pricesCheckedAt, product, sources } from '@/lib/guide/product';
import { siteUrl } from '@/lib/guide/site';

export const checkedNote =
  "Information above was checked against Apple's official websites. Checked: " +
  `${pricesCheckedAt}.`;
export const homeGuideLink = 'Back to the iPhone Duo Guide home';

export function regionCrumbName(slug: string) {
  if (slug === 'price/hong-kong') return 'Hong Kong price';
  if (slug === 'price/china-price') return 'China price';
  return '';
}

export function showRelatedGuides(slug: string, offerRegion?: string) {
  return (
    !['about', 'privacy', 'editorial-policy'].includes(slug) && !offerRegion
  );
}

export function faqPageJsonLd(faq: readonly { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export function breadcrumbJsonLd(path: string, currentName: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: new URL('/', siteUrl).href,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'iPhone Duo price',
        item: new URL('/price', siteUrl).href,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: currentName,
        item: new URL(path, siteUrl).href,
      },
    ],
  };
}

export function regionProductJsonLd(region: 'hkd' | 'cny') {
  const currency = region === 'hkd' ? 'HKD' : 'CNY';
  const storeUrl = region === 'hkd' ? sources.hk : sources.cn;
  const place = region === 'hkd' ? 'Hong Kong' : 'China';
  const amounts = product.prices.map((row) => row[region]);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'iPhone Duo',
    brand: { '@type': 'Brand', name: 'Apple' },
    description:
      `iPhone Duo prices at Apple's ${place} online store, checked ` +
      `${pricesCheckedAt}.`,
    image: new URL('/opengraph-image', siteUrl).href,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: currency,
      lowPrice: String(Math.min(...amounts)),
      highPrice: String(Math.max(...amounts)),
      offerCount: amounts.length,
      offers: product.prices.map((row) => ({
        '@type': 'Offer',
        name: `iPhone Duo ${row.storage}`,
        price: String(row[region]),
        priceCurrency: currency,
        url: storeUrl,
        seller: { '@type': 'Organization', name: 'Apple' },
      })),
    },
  };
}
