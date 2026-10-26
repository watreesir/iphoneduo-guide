import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  ChinaPriceDetail,
  HongKongPriceDetail,
} from '@/components/guide/product-tables';
import {
  availableLanguages,
  isPageAvailable,
  sitemapLanguages,
} from '@/lib/guide/availability';
import { languages } from '@/lib/guide/locales/config';
import {
  appleCare,
  cnyIncludedTax,
  cnyInstallment24,
  partNumbers,
  pricesCheckedAt,
  product,
  purchaseLimit,
  sources,
  wirelessChargingMaxW,
} from '@/lib/guide/product';
import { siteUrl } from '@/lib/guide/site';
import {
  breadcrumbJsonLd,
  checkedNote,
  faqPageJsonLd,
  regionCrumbName,
  regionProductJsonLd,
  showRelatedGuides,
} from '@/lib/guide/structured-data';

const hkForbidden = ['China', 'Chinese', 'mainland', 'RMB', 'CNY', '国行'];
const cnForbidden = ['Hong Kong', 'HK$', 'HKD', '港版'];

function readGuide(path: string) {
  const raw = readFileSync(path, 'utf8');
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`Missing frontmatter in ${path}`);
  const yaml = match[1];
  const body = match[2];
  function field(name: string) {
    const found = yaml.match(new RegExp(`^${name}: "(.*)"$`, 'm'));
    return found?.[1] ?? '';
  }
  const faq: { q: string; a: string }[] = [];
  for (const item of yaml.matchAll(/- q: "(.*)"\n {4}a: "(.*)"/g))
    faq.push({ q: item[1], a: item[2] });
  return { yaml, body, faq, field };
}

function faqHtml(faq: readonly { q: string; a: string }[]) {
  return renderToStaticMarkup(
    createElement(
      'section',
      { id: 'faq' },
      createElement('h2', null, 'FAQ'),
      faq.map((item) =>
        createElement(
          'div',
          { key: item.q },
          createElement('h3', null, item.q),
          createElement('p', null, item.a)
        )
      )
    )
  );
}

function surface(parts: string[]) {
  return parts.join('\n');
}

describe('price subpages and emulator ownership', () => {
  const hongKong = readGuide('content/guide/price/hong-kong.mdx');
  const china = readGuide('content/guide/price/china-price.mdx');
  const emulator = readGuide('content/guide/emulator.mdx');
  const price = readGuide('content/guide/price.mdx');
  const hkTable = renderToStaticMarkup(createElement(HongKongPriceDetail));
  const cnTable = renderToStaticMarkup(createElement(ChinaPriceDetail));
  const hkFaq = faqPageJsonLd(hongKong.faq);
  const cnFaq = faqPageJsonLd(china.faq);
  const hkProduct = regionProductJsonLd('hkd');
  const cnProduct = regionProductJsonLd('cny');
  const hkCrumb = breadcrumbJsonLd(
    '/price/hong-kong',
    regionCrumbName('price/hong-kong')
  );
  const cnCrumb = breadcrumbJsonLd(
    '/price/china-price',
    regionCrumbName('price/china-price')
  );

  it('keeps the /price title and meta description', () => {
    expect(price.field('title')).toBe(
      'iPhone Duo Prices: Hong Kong, China, US & UK'
    );
    expect(price.field('description')).toBe(
      'iPhone Duo starts at HK$17,499 in Hong Kong and RMB 15,999 in China. Compare storage prices, local preorder dates and official buying links.'
    );
    expect(price.field('summary')).toBe(price.field('description'));
    expect(price.body).not.toContain('/price/hong-kong');
    expect(price.body).not.toContain('/price/china-price');
    expect(price.body).not.toContain('Prices by region');
  });

  it('publishes the three new URLs in English only', () => {
    for (const path of [
      '/price/hong-kong',
      '/price/china-price',
      '/emulator',
    ]) {
      expect(availableLanguages(path)).toEqual(['en']);
      expect(sitemapLanguages(path)).toEqual(['en']);
      expect(isPageAvailable(path, 'en')).toBe(true);
      for (const locale of languages.filter((item) => item !== 'en'))
        expect(isPageAvailable(path, locale)).toBe(false);
    }
    expect(availableLanguages('/price')).toEqual([...languages]);
    expect(sitemapLanguages('/price')).toEqual(['en', 'zh', 'es', 'ja']);
  });

  it('renders Hong Kong prices from product.ts and omits China terms', () => {
    const page = surface([
      hongKong.field('title'),
      hongKong.field('description'),
      hongKong.field('headline'),
      hongKong.field('summary'),
      hongKong.body,
      hkTable,
      faqHtml(hongKong.faq),
      JSON.stringify(hkFaq),
      JSON.stringify(hkProduct),
      JSON.stringify(hkCrumb),
      checkedNote,
      regionCrumbName('price/hong-kong'),
    ]);
    for (const token of hkForbidden)
      expect(page.includes(token), token).toBe(false);
    expect(page).not.toContain('/price/china-price');
    expect(hkTable).toContain(`Checked ${pricesCheckedAt}`);
    expect(hkTable).toContain(sources.hk);
    for (const row of product.prices) {
      const sku = partNumbers.hkd[row.storage];
      expect(hkTable).toContain(row.storage);
      expect(hkTable).toContain(`HK$${row.hkd.toLocaleString('en-US')}`);
      expect(hkTable).toContain(sku.starWhite);
      expect(hkTable).toContain(sku.nightSky);
    }
    expect(hongKong.body).toContain(
      `HK$${appleCare.hkd.toLocaleString('en-US')}`
    );
    expect(hongKong.body).toContain(`${wirelessChargingMaxW.hkd}W`);
    expect(purchaseLimit).toBe(2);
    expect(hongKong.body).toContain('two');
    expect(showRelatedGuides('price/hong-kong', 'hkd')).toBe(false);
  });

  it('renders China prices from product.ts and omits Hong Kong terms', () => {
    const page = surface([
      china.field('title'),
      china.field('description'),
      china.field('headline'),
      china.field('summary'),
      china.body,
      cnTable,
      faqHtml(china.faq),
      JSON.stringify(cnFaq),
      JSON.stringify(cnProduct),
      JSON.stringify(cnCrumb),
      checkedNote,
      regionCrumbName('price/china-price'),
    ]);
    for (const token of cnForbidden)
      expect(page.includes(token), token).toBe(false);
    expect(page).not.toMatch(/\bHK\b/);
    expect(page).not.toContain('/price/hong-kong');
    expect(page).not.toContain('apple.com/hk');
    expect(cnTable).toContain(`Checked ${pricesCheckedAt}`);
    expect(cnTable).toContain(sources.cn);
    for (const row of product.prices) {
      const sku = partNumbers.cny[row.storage];
      expect(cnTable).toContain(`RMB ${row.cny.toLocaleString('en-US')}`);
      expect(cnTable).toContain(
        `RMB ${cnyInstallment24[row.storage].toLocaleString('en-US')}`
      );
      expect(cnTable).toContain(
        `RMB ${cnyIncludedTax[row.storage].toLocaleString('en-US')}`
      );
      expect(cnTable).toContain(sku.starWhite);
      expect(cnTable).toContain(sku.nightSky);
    }
    expect(china.body).toContain('A3721');
    expect(china.body).toContain(`${wirelessChargingMaxW.cny}W`);
    expect(china.body).toContain('RMB 109');
    expect(showRelatedGuides('price/china-price', 'cny')).toBe(false);
  });

  it('uses the same strings for the visible FAQ and FAQPage JSON-LD', () => {
    for (const faq of [hongKong.faq, china.faq, emulator.faq]) {
      const schema = faqPageJsonLd(faq);
      const html = faqHtml(faq);
      expect(schema.mainEntity).toHaveLength(faq.length);
      for (const [index, item] of faq.entries()) {
        expect(schema.mainEntity[index].name).toBe(item.q);
        expect(schema.mainEntity[index].acceptedAnswer.text).toBe(item.a);
        const visible = html
          .replace(/<[^>]+>/g, '\n')
          .replace(/&#x27;/g, "'")
          .replace(/&amp;/g, '&');
        expect(visible).toContain(item.q);
        expect(visible).toContain(item.a);
      }
    }
    const article = readFileSync('src/components/guide/article.tsx', 'utf8');
    expect(article).toContain('<h3>{item.q}</h3>');
    expect(article).toContain('<p>{item.a}</p>');
    expect(article).toContain('faqPageJsonLd(faq)');
  });

  it('builds single-currency product JSON-LD without merchant fields', () => {
    expect(hkProduct.description).toBe(
      "iPhone Duo prices at Apple's Hong Kong online store, checked 2026-10-26."
    );
    expect(cnProduct.description).toBe(
      "iPhone Duo prices at Apple's China online store, checked 2026-10-26."
    );
    expect(hkProduct.offers).toMatchObject({
      priceCurrency: 'HKD',
      lowPrice: '17499',
      highPrice: '27999',
      offerCount: 4,
    });
    expect(cnProduct.offers).toMatchObject({
      priceCurrency: 'CNY',
      lowPrice: '15999',
      highPrice: '26499',
      offerCount: 4,
    });
    expect(hkProduct.offers.offers.map((offer) => offer.price)).toEqual([
      '17499',
      '19299',
      '22799',
      '27999',
    ]);
    expect(cnProduct.offers.offers.map((offer) => offer.price)).toEqual([
      '15999',
      '17999',
      '21499',
      '26499',
    ]);
    expect(hkProduct.offers.offers[0].url).toBe(sources.hk);
    expect(cnProduct.offers.offers[0].url).toBe(sources.cn);
    expect(hkProduct.image).toBe(new URL('/opengraph-image', siteUrl).href);
    const banned = [
      'availability',
      'aggregateRating',
      'review',
      'shippingDetails',
      'hasMerchantReturnPolicy',
      'priceValidUntil',
    ];
    for (const schema of [hkProduct, cnProduct]) {
      const encoded = JSON.stringify(schema);
      for (const key of banned) expect(encoded).not.toContain(`"${key}"`);
    }
    expect(hkCrumb.itemListElement.map((item) => item.name)).toEqual([
      'Home',
      'iPhone Duo price',
      'Hong Kong price',
    ]);
    expect(cnCrumb.itemListElement.map((item) => item.name)).toEqual([
      'Home',
      'iPhone Duo price',
      'China price',
    ]);
    expect(hkCrumb.itemListElement[0].item.endsWith('/')).toBe(true);
    expect(new URL(hkCrumb.itemListElement[1].item).pathname).toBe('/price');
    expect(new URL(hkCrumb.itemListElement[2].item).pathname).toBe(
      '/price/hong-kong'
    );
    expect(checkedNote).toBe(
      "Information above was checked against Apple's official websites. Checked: 2026-10-26."
    );
  });

  it('names Xcode 27 and does not write 27.1', () => {
    const text = `${emulator.field('title')}\n${emulator.field('description')}\n${emulator.body}\n${JSON.stringify(faqPageJsonLd(emulator.faq))}`;
    expect(text).toContain('Xcode 27');
    expect(text).not.toContain('27.1');
    expect(emulator.faq).toHaveLength(3);
    expect(emulator.body).toContain('Try the iPhone Duo emulator online');
    expect(emulator.body).toContain('href="/experience"');
  });
});
