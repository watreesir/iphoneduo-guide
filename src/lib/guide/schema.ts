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
        ? 'iPhone Duo 独立指南：价格、上市时间、规格与 3D 模拟体验。'
        : 'Independent iPhone Duo guide: prices, release date, specs and a 3D simulator.',
  };
}

export function howToJsonLd(
  name: string,
  description: string,
  steps: { name: string; text: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    description,
    step: steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };
}

export function webApplicationJsonLd(
  locale: Language,
  url: string,
  description: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: locale === 'zh' ? 'iPhone Duo 3D 模拟器' : 'iPhone Duo 3D Simulator',
    url,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web browser',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description,
    publisher: {
      '@type': 'Organization',
      name: siteName,
      url: siteUrl,
    },
  };
}
