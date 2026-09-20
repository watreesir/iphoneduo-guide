import { languageInfo, type Language } from './locales/config';
import { siteName, siteUrl } from './site';

export const organizationId = `${siteUrl.replace(/\/$/, '')}/#organization`;
export const websiteId = `${siteUrl.replace(/\/$/, '')}/#website`;

export function faqPageJsonLd(
  pageUrl: string,
  items: readonly { q: string; a: string }[],
  locale: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: pageUrl,
    inLanguage: languageInfo[(locale as Language) || 'en']?.tag ?? 'en',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function organizationJsonLd() {
  const origin = siteUrl.replace(/\/$/, '');
  return {
    '@type': 'Organization',
    '@id': organizationId,
    name: siteName,
    url: origin,
    description:
      'Independent iPhone Duo guide and 3D studio. Not affiliated with or endorsed by Apple Inc.',
  };
}

export function webSiteJsonLd(locale: string) {
  const origin = siteUrl.replace(/\/$/, '');
  const language = (locale as Language) in languageInfo ? locale : 'en';
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    name: siteName,
    url: origin,
    inLanguage: languageInfo[language as Language].tag,
    publisher: { '@id': organizationId },
  };
}

export function siteGraphJsonLd(locale: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [organizationJsonLd(), webSiteJsonLd(locale)],
  };
}

export function howToJsonLd(
  pageUrl: string,
  name: string,
  description: string,
  steps: readonly { name: string; text: string }[],
  locale: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    description,
    url: pageUrl,
    inLanguage: languageInfo[(locale as Language) || 'en']?.tag ?? 'en',
    step: steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };
}

export function webApplicationJsonLd(
  pageUrl: string,
  name: string,
  description: string,
  locale: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    url: pageUrl,
    description,
    applicationCategory: 'BrowserApplication',
    operatingSystem: 'Any',
    inLanguage: languageInfo[(locale as Language) || 'en']?.tag ?? 'en',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: { '@id': organizationId },
  };
}
