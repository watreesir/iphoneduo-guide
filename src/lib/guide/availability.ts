import { languages, type Language } from './locales/config';

export const contentExpansionPaths = [
  '/hong-kong-vs-china',
  '/make-iphone-duo-animation',
  '/size-comparison',
  '/storage',
] as const;

// A language is listed only after the complete article and its components exist.
// Keep this per-page gate when adding future, partially translated articles.
const publishedLanguages: Partial<Record<string, readonly Language[]>> = {
  '/hong-kong-vs-china': languages,
  '/make-iphone-duo-animation': languages,
  '/size-comparison': languages,
  '/storage': languages,
  '/price/hong-kong': ['en'],
  '/price/china-price': ['en'],
  '/emulator': ['en'],
  '/stock': ['en'],
};

export function availableLanguages(path: string): readonly Language[] {
  return publishedLanguages[path] ?? languages;
}

// Sitemap submission is a crawl-budget subset. HTML hreflang, the language
// menu, and indexability keep using availableLanguages() for every locale.
const sitemapLocalizedLanguages = new Set<Language>(['ja', 'es', 'zh']);
const sitemapLocalizedPaths = new Set(['/experience', '/price']);

export function sitemapLanguages(path: string): readonly Language[] {
  return availableLanguages(path).filter(
    (locale) =>
      locale === 'en' ||
      (sitemapLocalizedPaths.has(path) && sitemapLocalizedLanguages.has(locale))
  );
}

export function isPageAvailable(path: string, locale: string) {
  return availableLanguages(path).some((language) => language === locale);
}
