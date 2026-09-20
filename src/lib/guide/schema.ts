import { siteName, siteUrl, type Language } from './site';

export function faqPageJsonLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: siteName,
    url: siteUrl,
    logo: `${siteUrl}/icon.svg`,
    description:
      'An independent guide to Apple’s first foldable iPhone. Not affiliated with or endorsed by Apple Inc.',
  };
}

export function websiteJsonLd(locale: Language) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: siteName,
    url: siteUrl,
    inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
    publisher: { '@id': `${siteUrl}/#organization` },
    description:
      locale === 'zh'
        ? 'iPhone Duo 独立指南：价格、上市时间与规格。'
        : 'Independent iPhone Duo guide: prices, release date and specs.',
  };
}
