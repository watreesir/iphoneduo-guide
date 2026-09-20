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
};

export function availableLanguages(path: string): readonly Language[] {
  return publishedLanguages[path] ?? languages;
}

export function isPageAvailable(path: string, locale: string) {
  return availableLanguages(path).some((language) => language === locale);
}
