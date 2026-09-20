import { describe, expect, it } from 'vitest';
import { createText } from '@/lib/guide/locales/text';
import es from '@/lib/guide/locales/es.json';
import {
  getExperienceFaqs,
  getExperienceHowTo,
  getPageFaqs,
} from '@/lib/guide/faqs';
import {
  faqPageJsonLd,
  howToJsonLd,
  siteGraphJsonLd,
  webApplicationJsonLd,
} from '@/lib/guide/json-ld';
import {
  priceDirectAnswer,
  priceSeoTitle,
  startingPriceLabels,
} from '@/lib/guide/money';
import { product } from '@/lib/guide/product';
import { pageUrl, siteUrl } from '@/lib/guide/site';

const t = createText({});
const tes = createText(es);

describe('additive SEO helpers', () => {
  it('formats starting prices from the product source of truth', () => {
    const prices = startingPriceLabels('en');
    expect(prices.hkd).toBe(
      `HK$${product.prices[0].hkd.toLocaleString('en-US')}`
    );
    expect(prices.cny).toBe(
      `RMB ${product.prices[0].cny.toLocaleString('en-US')}`
    );
    expect(priceSeoTitle('en', t)).toContain(prices.hkd);
    expect(priceSeoTitle('en', t)).toContain(prices.cny);
    expect(priceDirectAnswer('en', t)).toContain(prices.hkd);
    expect(priceDirectAnswer('en', t)).toContain(prices.cny);
    expect(priceDirectAnswer('en', t)).not.toMatch(/\bINR\b/);
  });

  it('keeps canonical URLs without trailing slashes', () => {
    const origin = siteUrl.replace(/\/$/, '');
    expect(pageUrl('en', '/')).toBe(origin);
    expect(pageUrl('en', '/price')).toBe(`${origin}/price`);
    expect(pageUrl('zh', '/experience')).toBe(`${origin}/zh/experience`);
    expect(pageUrl('en', '/price').endsWith('/')).toBe(false);
  });

  it('publishes visible price FAQs without inventing INR', () => {
    const faqs = getPageFaqs('price', 'en', t);
    expect(faqs.map((item) => item.q)).toContain('How much is the iPhone Duo?');
    expect(faqs.some((item) => item.q.includes('Hong Kong'))).toBe(true);
    expect(faqs.some((item) => item.q.includes('China'))).toBe(true);
    expect(faqs.some((item) => item.q.includes('India'))).toBe(true);
    const india = faqs.find((item) => item.q.includes('India'));
    expect(india?.a).toMatch(/does not invent an INR/);
    expect(india?.a).not.toMatch(/₹|Rs\.|INR\s*\d/);
  });

  it('covers release, specs, size, name and buying-guide questions', () => {
    expect(getPageFaqs('release-date', 'en', t).map((item) => item.q)).toEqual(
      expect.arrayContaining([
        'When does the iPhone Duo come out?',
        'When can I pre-order the iPhone Duo?',
      ])
    );
    const specs = getPageFaqs('specs', 'en', t).map((item) => item.q);
    expect(specs).toEqual(
      expect.arrayContaining([
        'Does iPhone Duo have MagSafe?',
        'Does iPhone Duo have Face ID?',
        'Does iPhone Duo have a crease?',
      ])
    );
    expect(
      getPageFaqs('size-comparison', 'en', t).some((item) =>
        item.q.includes('How big')
      )
    ).toBe(true);
    expect(
      getPageFaqs('name', 'en', t).some((item) =>
        item.q.includes('iPhone 18 Duo')
      )
    ).toBe(true);
    const buying = getPageFaqs('buying-guide', 'en', t).map((item) => item.q);
    expect(buying).toEqual(
      expect.arrayContaining([
        'iPhone Duo vs Samsung Fold',
        'iPhone Duo vs iPhone 18 Pro Max',
        'How do cases work for iPhone Duo?',
      ])
    );
  });

  it('states that Duo Studio is not real iOS', () => {
    const faqs = getExperienceFaqs('en', t);
    expect(faqs.some((item) => /real iOS simulator/i.test(item.q))).toBe(true);
    expect(
      faqs.some((item) => /cannot install App Store apps/i.test(item.a))
    ).toBe(true);
    const howTo = getExperienceHowTo('en', t);
    expect(howTo.steps).toHaveLength(3);
    expect(howTo.steps.at(-1)?.text).toMatch(/not real iOS/);
  });

  it('builds Organization, WebSite, FAQPage, HowTo and WebApplication schema', () => {
    const graph = JSON.stringify(siteGraphJsonLd('en'));
    expect(graph).toContain('"Organization"');
    expect(graph).toContain('"WebSite"');
    const faq = faqPageJsonLd(
      'https://iphoneduo.io/price',
      getPageFaqs('price', 'en', t),
      'en'
    );
    expect(faq['@type']).toBe('FAQPage');
    expect(faq.mainEntity.length).toBeGreaterThan(3);
    const app = webApplicationJsonLd(
      'https://iphoneduo.io/experience',
      'Duo Studio',
      '3D simulator',
      'en'
    );
    expect(app['@type']).toBe('WebApplication');
    expect(JSON.stringify(app)).not.toContain('AggregateRating');
    const howTo = getExperienceHowTo('en', t);
    const howToLd = howToJsonLd(
      'https://iphoneduo.io/experience',
      howTo.name,
      howTo.description,
      howTo.steps,
      'en'
    );
    expect(howToLd['@type']).toBe('HowTo');
    expect(howToLd.step).toHaveLength(3);
  });

  it('localizes shared FAQ strings through existing dictionaries', () => {
    const faqs = getPageFaqs('price', 'es', tes);
    expect(faqs[0].q).toBe('¿Cuánto cuesta el iPhone Duo?');
    expect(priceSeoTitle('es', tes)).toContain('Precio iPhone Duo');
  });
});
